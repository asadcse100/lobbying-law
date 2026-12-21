#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

: "$APP_ENV"
: "$MYSQL_CNF"
: "$DB_NAME"
: "$BACKUP_AGE_RECIPIENT"
: "$BACKUP_BUCKET"
: "$DOCUMENTS_BUCKET"
: "$DOCUMENTS_BACKUP_BUCKET"
: "$BACKUP_KMS_KEY_ID"
: "$AWS_REGION"

[[ "$APP_ENV" == "staging" ]] || { echo "Refusing: this script is staging-only." >&2; exit 2; }
[[ -f "$MYSQL_CNF" ]] || { echo "MYSQL_CNF file not found." >&2; exit 2; }
[[ "$BACKUP_BUCKET" != "$DOCUMENTS_BUCKET" ]] || { echo "Database backup bucket must be separate from the source documents bucket." >&2; exit 2; }
[[ "$DOCUMENTS_BACKUP_BUCKET" != "$DOCUMENTS_BUCKET" ]] || { echo "Documents backup bucket must be separate from the source documents bucket." >&2; exit 2; }

for tool in mysqldump gzip age aws sha256sum; do
  command -v "$tool" >/dev/null 2>&1 || { echo "Required tool missing: $tool" >&2; exit 2; }
done

versioning="$(aws s3api get-bucket-versioning --bucket "$BACKUP_BUCKET" --query Status --output text)"
[[ "$versioning" == "Enabled" ]] || { echo "Database backup bucket versioning must be enabled." >&2; exit 2; }
doc_versioning="$(aws s3api get-bucket-versioning --bucket "$DOCUMENTS_BACKUP_BUCKET" --query Status --output text)"
[[ "$doc_versioning" == "Enabled" ]] || { echo "Documents backup bucket versioning must be enabled." >&2; exit 2; }

stamp="$(date -u +%Y%m%dT%H%M%SZ)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

echo "Creating encrypted MySQL backup for staging database: $DB_NAME"
mysqldump --defaults-extra-file="$MYSQL_CNF" \
  --single-transaction --routines --triggers --events --hex-blob \
  "$DB_NAME" \
  | gzip -9 \
  | age -r "$BACKUP_AGE_RECIPIENT" \
  > "$tmp/database.sql.gz.age"

sha256sum "$tmp/database.sql.gz.age" > "$tmp/database.sql.gz.age.sha256"

aws s3 cp "$tmp/database.sql.gz.age" "s3://$BACKUP_BUCKET/database/$stamp.sql.gz.age" \
  --region "$AWS_REGION" --sse aws:kms --sse-kms-key-id "$BACKUP_KMS_KEY_ID" --only-show-errors
aws s3 cp "$tmp/database.sql.gz.age.sha256" "s3://$BACKUP_BUCKET/database/$stamp.sql.gz.age.sha256" \
  --region "$AWS_REGION" --sse aws:kms --sse-kms-key-id "$BACKUP_KMS_KEY_ID" --only-show-errors

echo "Copying private document objects to a separate, versioned backup bucket."
aws s3 sync "s3://$DOCUMENTS_BUCKET/" "s3://$DOCUMENTS_BACKUP_BUCKET/snapshots/$stamp/" \
  --region "$AWS_REGION" --sse aws:kms --sse-kms-key-id "$BACKUP_KMS_KEY_ID" --only-show-errors

echo "Backup completed."
echo "Database object: s3://$BACKUP_BUCKET/database/$stamp.sql.gz.age"
echo "Documents snapshot: s3://$DOCUMENTS_BACKUP_BUCKET/snapshots/$stamp/"
echo "Record this timestamp with the staging release evidence."
