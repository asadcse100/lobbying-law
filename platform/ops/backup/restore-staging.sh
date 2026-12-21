#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

: "$RESTORE_TARGET"
: "$RESTORE_CONFIRM"
: "$MYSQL_CNF"
: "$DB_NAME"
: "$BACKUP_DB_OBJECT"
: "$BACKUP_DB_SHA256_OBJECT"
: "$BACKUP_AGE_IDENTITY"
: "$DOCUMENTS_SNAPSHOT_URI"
: "$RESTORED_DOCUMENTS_BUCKET"
: "$DOCUMENTS_BACKUP_BUCKET"
: "$AWS_REGION"

[[ "$RESTORE_TARGET" == "staging" ]] || { echo "Refusing: only staging restore is supported by this script." >&2; exit 2; }
[[ "$RESTORE_CONFIRM" == "RESTORE-STAGING" ]] || { echo "Refusing: set RESTORE_CONFIRM=RESTORE-STAGING after reviewing the target." >&2; exit 2; }
[[ -f "$MYSQL_CNF" && -f "$BACKUP_AGE_IDENTITY" ]] || { echo "MySQL option file or age identity file is missing." >&2; exit 2; }
[[ "$RESTORED_DOCUMENTS_BUCKET" != "$DOCUMENTS_BACKUP_BUCKET" ]] || { echo "Restore bucket must not be the backup bucket." >&2; exit 2; }

for tool in aws age gzip mysql; do
  command -v "$tool" >/dev/null 2>&1 || { echo "Required tool missing: $tool" >&2; exit 2; }
done

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

echo "Downloading encrypted staging database backup."
aws s3 cp "$BACKUP_DB_OBJECT" "$tmp/database.sql.gz.age" --region "$AWS_REGION" --only-show-errors
aws s3 cp "$BACKUP_DB_SHA256_OBJECT" "$tmp/database.sql.gz.age.sha256" --region "$AWS_REGION" --only-show-errors
expected_hash="$(awk '{print $1}' "$tmp/database.sql.gz.age.sha256")"
actual_hash="$(sha256sum "$tmp/database.sql.gz.age" | awk '{print $1}')"
[[ -n "$expected_hash" && "$expected_hash" == "$actual_hash" ]] || { echo "Encrypted database backup checksum verification failed." >&2; exit 2; }

echo "Decrypting and restoring into staging database: $DB_NAME"
age -d -i "$BACKUP_AGE_IDENTITY" "$tmp/database.sql.gz.age" \
  | gzip -dc \
  | mysql --defaults-extra-file="$MYSQL_CNF" "$DB_NAME"

echo "Copying the document snapshot into a separate restore bucket."
aws s3 sync "$DOCUMENTS_SNAPSHOT_URI" "s3://$RESTORED_DOCUMENTS_BUCKET/" \
  --region "$AWS_REGION" --only-show-errors

echo "Verify object encryption and checksums, then set AWS_DOCUMENTS_BUCKET to the restored bucket."
echo "Database restore command completed. Application-level record, checksum and permission checks are still required."
