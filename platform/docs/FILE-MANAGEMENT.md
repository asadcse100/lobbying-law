# Central File Management

The Laravel API exposes a permission-filtered staff File Manager at `/{locale}/admin/files` and `/api/v1/admin/files`.

## Scope

The File Manager is a central inventory, not a replacement for the source workflows. It indexes case documents, client vault documents, public mediation application form PDFs, submitted application PDFs and CMS cover images uploaded through the existing CMS image endpoint.

The central list supports search, pagination and authenticated downloads. Each download is audited. Downloads are blocked for archived client documents and private case/submission files that have not passed malware scanning. Destructive delete/archive actions are intentionally excluded; retention and evidence handling remain in each source workflow.

## Access control

| Source | Required permission |
|---|---|
| Case documents | `cases.view` and `cases.documents.manage` |
| Client vault | `files.client_documents.view` |
| Mediation application PDFs | `settings.general.manage` |
| Submitted applications | `intake.view` |
| CMS media | `cms.content.manage` or `cms.pages.manage` |

Admin API requests also require an authenticated staff role and verified MFA.

## Storage

Private documents use the disk configured by `ADR_DOCUMENT_DISK` (default: `local`). The `private_documents_s3` disk is defined in `config/filesystems.php`; install the Flysystem S3 adapter and configure bucket credentials before setting `ADR_DOCUMENT_DISK=private_documents_s3`.

CMS cover images continue to use the `public` disk. Case evidence, client vault documents and application submissions must never be placed on a public disk.

The existing `llca:copy-private-documents` command copies and verifies existing private files without changing database paths. Back up storage and the database before migration, then test file counts, checksums and download flows before switching the production environment variable.

## Local verification

From `platform/apps/api`, run `php artisan migrate`, `php artisan test --filter=FileManagerAccessTest`, `php artisan test --filter=SecureCasePortalTest` and `php artisan test --filter=MediationApplicationDocumentsTest`.