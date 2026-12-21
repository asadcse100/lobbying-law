# Staging UAT and Operational Verification

This checklist is for a disposable staging environment with synthetic names, email addresses, dispute facts and documents only. Do not upload real party information or client evidence until every release gate is accepted.

## 1. Start local infrastructure

From the platform directory:

    docker compose up -d mysql redis clamav
    docker compose ps
    docker compose logs --tail=80 clamav

The local ClamAV TCP port is bound to 127.0.0.1:3310 only. It must not be exposed to the public internet. The official ClamAV daemon TCP protocol does not provide encryption or authentication; production deployments must use localhost or a trusted private container/network segment.

In the API environment file set:

    ADR_DOCUMENT_DISK=local
    CLAMAV_HOST=127.0.0.1
    CLAMAV_PORT=3310
    CLAMAV_TIMEOUT=60

Then verify the daemon:

    cd apps/api
    php artisan llca:check-clamav
    php artisan llca:check-clamav --test-signature

The second command submits the harmless EICAR antivirus test signature and expects ClamAV to report it as infected. It does not upload or retain the test file.

## 2. Identity and role UAT

Create test accounts through the admin UI/invitation workflow. Do not seed shared passwords or commit test credentials.

- Staff: /en/admin/login and /bn/admin/login. Confirm staff-only dashboard routes require active account, role permission and confirmed MFA.
- Client: /en/client/login and /bn/client/login. Confirm only client/bank/finance/borrower/authorised-representative roles can use this audience.
- Mediator: /en/mediator/login and /bn/mediator/login. Confirm only mediator accounts can use this audience.
- Partner: /en/partner/login and /bn/partner/login. Confirm only partner accounts can use this audience.
- Attempt each account through the wrong login audience. It must be redirected to its correct audience or signed out with a clear error. It must never receive another role's workspace.
- Verify MFA enrolment, authenticator challenge, recovery-code use, sign-out and session revocation.

## 3. Public application and enquiry UAT

Use fake data and a mailbox under your control.

- Submit English and Bangla enquiries. Confirm a reference number is returned, locale/source metadata is saved, privacy consent is mandatory, and the honeypot blocks automated submissions.
- Submit fee quote and mediation requests. Confirm server-side validation, reference number generation, consent requirements and the correct admin intake queue.
- Upload a synthetic one-party and multi-party PDF. Confirm uploads are rejected when ClamAV is stopped, and no file or database record is retained.
- Upload a non-PDF, oversized file and the EICAR test file through a disposable test-only upload path. They must be rejected. Never use actual malware samples.
- Verify the two published application-form PDFs are downloadable only while active and can be replaced/removed by an authorised settings administrator.

## 4. Case, portal and document UAT

Use synthetic organizations, invited user accounts and dummy PDFs.

- Create a test case; invite a client party and mediator separately; confirm invite tokens expire, are single-use and can be revoked.
- Confirm a party cannot view another case, and a pending/revoked member cannot access its case.
- Confirm a mediator in conflict-screening status sees only the screening information; before appointment acceptance the mediator must not see case summary, hearings or documents.
- After appointment acceptance, verify only explicitly authorised mediator data is available.
- Verify staff-only documents cannot be downloaded by client parties or mediators.
- Upload a clean PDF through Client Vault and Case Portal. Confirm private storage, clean scan status, SHA-256 value, access scope, audit event and download response headers.
- Verify a mediator receives no Client Vault entry and all three Client Vault API operations remain forbidden for mediator role.
- Verify organisation-scoped documents are visible only to users with accepted, active organisation membership.
- Verify archiving, membership revocation and account deactivation take effect immediately.

## 5. Private S3 storage and encryption

Do not change ADR_DOCUMENT_DISK until the destination bucket and migration are verified.

1. Before enabling S3 storage, install its optional adapter in the API project: `composer require league/flysystem-aws-s3-v3:^3.25.1`. Commit the resulting composer.json and composer.lock together. Then create a dedicated private AWS S3 bucket for documents. Enable Block Public Access and default server-side encryption with AWS KMS. Keep the KMS key and bucket in an approved region.
2. Use an IAM role/user scoped to the documents bucket only, with the minimum required object and bucket permissions. Permit KMS encrypt/decrypt/data-key operations only for the document key and required role.
3. Configure AWS_DOCUMENTS_BUCKET, AWS credentials/role, region, and AWS_S3_KMS_KEY_ID in secret storage. Keep AWS_SERVER_SIDE_ENCRYPTION=aws:kms.
4. Run a dry run first:

        cd platform/apps/api
        php artisan llca:copy-private-documents --source=local --target=private_documents_s3 --dry-run

5. Review the record counts and confirm the target bucket is correct. Then copy and checksum-verify:

        php artisan llca:copy-private-documents --source=local --target=private_documents_s3

6. Verify representative objects using aws s3api head-object and confirm ServerSideEncryption=aws:kms (and the expected KMS key). Confirm the bucket policy blocks non-TLS access and public reads.
7. Only after the copy report and object metadata checks pass, set ADR_DOCUMENT_DISK=private_documents_s3, clear Laravel config cache, restart workers and run upload/download tests.
8. Keep the source copy until the backup and restore test is accepted. Rollback is to switch the disk setting back to the source disk, not to delete the S3 objects.

The configured Flysystem S3 adapter applies private object visibility (S3 ACL) and the AWS KMS server-side encryption parameters to writes. For this implementation, keep bucket ACLs enabled with private ACLs while S3 Block Public Access blocks public ACL grants. Do not choose BucketOwnerEnforced ACL-disabled Object Ownership unless the adapter is replaced/configured to omit ACL headers and that change is tested first.

## 6. SMTP verification

Keep MAIL_MAILER=log in local development. In staging, place SMTP host, port, scheme, username, password and sender address in the approved secret manager. Do not commit credentials.

Send one test email to a mailbox you control:

    cd platform/apps/api
    php artisan llca:send-test-email you-control@example.com

A successful command means the SMTP transport accepted the message; it does not prove inbox delivery. Confirm receipt, spam placement, message headers, SPF, DKIM and DMARC. Also test bounce and provider failure handling.

## 7. Backup and restore rehearsal

- Enable versioning on both the document bucket and its separate backup bucket.
- Store database backups encrypted with age and additionally encrypted at rest in S3 with KMS.
- Keep backup credentials/age identity separate from application credentials.
- Run `bash platform/ops/backup/backup-staging.sh` with `APP_ENV=staging`, a protected `MYSQL_CNF` file (mode 0600), `DB_NAME`, `BACKUP_AGE_RECIPIENT`, `BACKUP_BUCKET`, `DOCUMENTS_BUCKET`, `DOCUMENTS_BACKUP_BUCKET`, `BACKUP_KMS_KEY_ID` and `AWS_REGION`.
- Restore to a fresh disposable staging database and a fresh empty documents bucket using `bash platform/ops/backup/restore-staging.sh`. Supply `RESTORE_TARGET=staging`, `RESTORE_CONFIRM=RESTORE-STAGING`, `MYSQL_CNF`, `DB_NAME`, `BACKUP_DB_OBJECT`, `BACKUP_DB_SHA256_OBJECT`, `BACKUP_AGE_IDENTITY`, `DOCUMENTS_SNAPSHOT_URI`, `RESTORED_DOCUMENTS_BUCKET`, `DOCUMENTS_BACKUP_BUCKET` and `AWS_REGION`. The restore script verifies the encrypted database backup SHA-256 before decrypting.
- Verify record counts, critical references, document SHA-256 values, a sample download, and case/portal permissions after restore.
- Record elapsed restore time and obtain a second-person review of the evidence.

## 8. Independent security review and release record

A qualified reviewer who did not implement this platform should review:
- Authentication/MFA/session cookie configuration, CSRF, CORS, rate limiting and account lifecycle.
- Role matrix and object-level authorization, including IDOR attempts across cases, documents and organizations.
- Upload content validation, ClamAV fail-closed behavior, private storage, encryption, key policy and backup access.
- Audit-log integrity, secret exposure, dependency audit, TLS configuration, HTTP security headers and error handling.
- Payment callback verification and notification privacy.
- Retention, deletion, incident response, data-processing terms and bilingual consent wording.

Attach the review report, remediation list, successful restore evidence, SMTP delivery evidence and signed business/legal/compliance approvals to the release record. No production cutover is authorised by CI results alone.
