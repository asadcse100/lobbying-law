<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use App\Models\ContentEntry;
use App\Services\HtmlContentSanitizer;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Validator;

class AdminContentController extends Controller
{
    private const CONTENT_TYPES = ['page', 'insight', 'faq', 'announcement', 'specialist_capability', 'practice_area', 'case_study', 'credential', 'resource', 'publication', 'career', 'governance', 'panel_member', 'board_member', 'team_member', 'mission_value', 'organogram', 'privacy_policy', 'terms_of_use', 'disclaimer', 'cookie_notice'];

    private function permissionFor(string $type): string
    {
        return in_array($type, ['page', 'privacy_policy', 'terms_of_use', 'disclaimer', 'cookie_notice'], true) ? 'cms.pages.manage' : 'cms.content.manage';
    }

    private function ensureCanManage(User $user, string $type): void
    {
        abort_unless($user->hasPermissionTo($this->permissionFor($type)), 403, 'You do not have permission to manage this content type.');
    }

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'type' => ['nullable', Rule::in(self::CONTENT_TYPES)],
            'locale' => ['nullable', Rule::in(['en', 'bn'])],
            'search' => ['nullable', 'string', 'max:120'],
        ]);
        $canPages = $request->user()->hasPermissionTo('cms.pages.manage');
        $canContent = $request->user()->hasPermissionTo('cms.content.manage');
        abort_unless($canPages || $canContent, 403);
        if (! empty($filters['type'])) $this->ensureCanManage($request->user(), $filters['type']);

        $pageTypes = ['page', 'privacy_policy', 'terms_of_use', 'disclaimer', 'cookie_notice'];
        $entries = ContentEntry::query()
            ->when(! $canPages, fn ($q) => $q->whereNotIn('content_type', $pageTypes))
            ->when(! $canContent, fn ($q) => $q->whereIn('content_type', $pageTypes))
            ->when($filters['type'] ?? null, fn ($q, $type) => $q->where('content_type', $type))
            ->when($filters['locale'] ?? null, fn ($q, $locale) => $q->where('locale', $locale))
            ->when($filters['search'] ?? null, fn ($q, $search) => $q->where(fn ($n) => $n->where('title', 'like', '%'.$search.'%')->orWhere('slug', 'like', '%'.$search.'%')))
            ->latest()->paginate(20);

        return response()->json(['data' => $entries]);
    }

    public function store(Request $request): JsonResponse
    {
        $contentType = $request->validate(['content_type' => ['required', Rule::in(self::CONTENT_TYPES)]])['content_type'];
        $this->ensureCanManage($request->user(), $contentType);
        $data = $this->validated($request);
        $this->assertOrganogramHierarchy($data);
        $data['body'] = HtmlContentSanitizer::clean($data['body'] ?? null);
        $data['created_by'] = $request->user()->id;
        $data['updated_by'] = $request->user()->id;
        $data['published_at'] = $data['status'] === 'published' ? now() : null;
        $entry = ContentEntry::query()->create($data);
        $this->audit($request, $entry, 'content_entry.created', [], [
            'content_type' => $entry->content_type, 'locale' => $entry->locale, 'slug' => $entry->slug, 'status' => $entry->status,
        ]);

        return response()->json(['data' => $entry], 201);
    }

    public function update(Request $request, ContentEntry $entry): JsonResponse
    {
        $this->ensureCanManage($request->user(), $entry->content_type);
        $contentType = $request->validate(['content_type' => ['required', Rule::in(self::CONTENT_TYPES)]])['content_type'];
        $this->ensureCanManage($request->user(), $contentType);
        $data = $this->validated($request, $entry);
        $this->assertOrganogramHierarchy($data, $entry);
        $data['body'] = HtmlContentSanitizer::clean($data['body'] ?? null);
        $data['updated_by'] = $request->user()->id;
        $data['published_at'] = $data['status'] === 'published' ? ($entry->published_at ?? now()) : null;
        $before = ['title' => $entry->title, 'status' => $entry->status, 'slug' => $entry->slug];
        $entry->update($data);
        $this->audit($request, $entry, 'content_entry.updated', $before, ['title' => $entry->title, 'status' => $entry->status, 'slug' => $entry->slug]);

        return response()->json(['data' => $entry->fresh()]);
    }

    public function destroy(Request $request, ContentEntry $entry): JsonResponse
    {
        $this->ensureCanManage($request->user(), $entry->content_type);
        $before = ['title' => $entry->title, 'content_type' => $entry->content_type, 'status' => $entry->status];
        $this->audit($request, $entry, 'content_entry.deleted', $before, []);
        $entry->delete();

        return response()->json(['message' => 'Content entry deleted.']);
    }


    public function uploadImage(Request $request): JsonResponse
    {
        $purpose = $request->validate([
            'purpose' => ['nullable', Rule::in(['ll-cure', 'resource', 'editor'])],
        ])['purpose'] ?? 'll-cure';
        if ($purpose === 'editor') {
            abort_unless(
                $request->user()->hasPermissionTo('cms.content.manage')
                || $request->user()->hasPermissionTo('cms.pages.manage'),
                403,
                'You do not have permission to upload CMS media.'
            );
        } else {
            $this->ensureCanManage($request->user(), $purpose === 'resource' ? 'resource' : 'specialist_capability');
        }

        $request->validate([
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:8192'],
        ]);

        $file = $request->file('image');
        $directory = match ($purpose) {
            'resource' => 'cms/resources',
            'editor' => 'cms/editor',
            default => 'cms/ll-cure',
        };
        $path = $file->store($directory, 'public');

        if (! $path) {
            throw new \RuntimeException('The image could not be stored.');
        }

        AdminAuditLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => match ($purpose) {
                'resource' => 'cms.resource_image.uploaded',
                'editor' => 'cms.editor_media.uploaded',
                default => 'cms.cover_image.uploaded',
            },
            'subject_type' => ContentEntry::class,
            'subject_id' => null,
            'before_payload' => null,
            'after_payload' => [
                'path' => $path,
                'original_filename' => basename(str_replace('\\', '/', $file->getClientOriginalName())),
                'size_bytes' => $file->getSize(),
            ],
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
            'created_at' => now(),
        ]);

        return response()->json([
            'message' => match ($purpose) {
                'resource' => 'Resource image uploaded.',
                'editor' => 'CMS editor image uploaded.',
                default => 'LL-CURE cover image uploaded.',
            },
            'data' => [
                'url' => '/storage/'.$path,
                'original_filename' => basename(str_replace('\\', '/', $file->getClientOriginalName())),
                'size_bytes' => $file->getSize(),
            ],
        ], 201);
    }

    public function uploadEditorMedia(Request $request): JsonResponse
    {
        abort_unless(
            $request->user()->hasPermissionTo('cms.content.manage')
            || $request->user()->hasPermissionTo('cms.pages.manage'),
            403,
            'You do not have permission to upload CMS media.'
        );

        $kind = $request->validate([
            'kind' => ['required', Rule::in(['image', 'video'])],
        ])['kind'];

        $rules = $kind === 'image'
            ? ['file' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:8192']]
            : ['file' => ['required', 'file', 'mimetypes:video/mp4,video/webm,video/ogg,application/ogg', 'max:102400']];

        $request->validate($rules);

        $file = $request->file('file');
        $directory = $kind === 'image' ? 'cms/editor/images' : 'cms/editor/videos';
        $path = $file->store($directory, 'public');

        if (! $path || ! Storage::disk('public')->exists($path)) {
            throw new \\RuntimeException('The uploaded media could not be stored. Check the public storage disk permissions.');
        }

        $originalFilename = basename(str_replace('\\\\', '/', $file->getClientOriginalName()));
        $sizeBytes = (int) $file->getSize();

        AdminAuditLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => $kind === 'image' ? 'cms.editor_image.uploaded' : 'cms.editor_video.uploaded',
            'subject_type' => ContentEntry::class,
            'subject_id' => null,
            'before_payload' => null,
            'after_payload' => [
                'kind' => $kind,
                'path' => $path,
                'original_filename' => $originalFilename,
                'mime_type' => $file->getMimeType(),
                'size_bytes' => $sizeBytes,
            ],
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
            'created_at' => now(),
        ]);

        return response()->json([
            'message' => $kind === 'image' ? 'CMS image uploaded.' : 'CMS video uploaded.',
            'data' => [
                'url' => '/storage/'.$path,
                'kind' => $kind,
                'original_filename' => $originalFilename,
                'mime_type' => $file->getMimeType(),
                'size_bytes' => $sizeBytes,
            ],
        ], 201);
    }

    private function validated(Request $request, ?ContentEntry $entry = null): array
    {
        $candidate = trim((string) ($request->input('slug') ?: $request->input('title')));
        $slug = Str::slug($candidate);
        if ($slug === '') $slug = 'entry-'.Str::lower(Str::random(12));
        $request->merge(['slug' => $slug]);

        $unique = Rule::unique('content_entries', 'slug')->where(
            fn ($query) => $query->where('content_type', $request->input('content_type'))->where('locale', $request->input('locale'))
        );
        if ($entry) $unique->ignore($entry->getKey());

        $data = $request->validate([
            'content_type' => ['required', Rule::in(self::CONTENT_TYPES)],
            'locale' => ['required', Rule::in(['en', 'bn'])],
            'slug' => ['required', 'string', 'max:160', $unique],
            'title' => ['required', 'string', 'min:2', 'max:220'],
            'excerpt' => ['nullable', 'string', 'max:500'],
            'body' => ['nullable', 'string', 'max:50000'],
            'status' => ['required', Rule::in(['draft', 'published', 'archived'])],
            'seo_title' => ['nullable', 'string', 'max:220'],
            'seo_description' => ['nullable', 'string', 'max:320'],
            'metadata' => ['nullable', 'array'],
        ]);

        if ($data['content_type'] === 'organogram') {
            $rules = [
                'position' => ['nullable', 'string', 'max:160'],
                'department' => ['nullable', 'string', 'max:160'],
                'parent_slug' => ['nullable', 'string', 'max:160', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
                'display_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
                'photo_url' => ['nullable', 'string', 'max:2048', $this->safeProfileImageRule()],
            ];
        } elseif ($data['content_type'] === 'insight') {
            $rules = [
                'category' => ['nullable', 'string', 'max:80'],
                'author' => ['nullable', 'string', 'max:120'],
                'read_time' => ['nullable', 'integer', 'min:1', 'max:120'],
                'display_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
                'cover_image' => ['nullable', 'string', 'max:2048', $this->safeProfileImageRule()],
                'cover_image_alt' => ['nullable', 'string', 'max:180'],
            ];
        } elseif ($data['content_type'] === 'specialist_capability') {
            $rules = [
                'category' => ['nullable', 'string', 'max:80'],
                'display_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
                'cover_image' => ['nullable', 'string', 'max:2048', $this->safeProfileImageRule()],
                'cover_image_alt' => ['nullable', 'string', 'max:180'],
            ];
        } elseif ($data['content_type'] === 'resource') {
            $rules = [
                'resource_type' => ['nullable', Rule::in(['photo', 'video', 'ebook'])],
                'category' => ['nullable', 'string', 'max:80'],
                'display_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
                'cover_image' => ['nullable', 'string', 'max:2048', $this->safeProfileImageRule()],
                'cover_image_alt' => ['nullable', 'string', 'max:180'],
                'video_url' => ['nullable', 'string', 'max:2048', $this->safeResourceUrlRule()],
                'download_url' => ['nullable', 'string', 'max:2048', $this->safeResourceUrlRule()],
            ];
        } elseif (in_array($data['content_type'], ['privacy_policy', 'terms_of_use', 'disclaimer', 'cookie_notice'], true)) {
            $rules = [
                'effective_date' => ['nullable', 'date'],
                'version' => ['nullable', 'string', 'max:40'],
                'review_status' => ['nullable', Rule::in(['draft', 'approved'])],
            ];
        } elseif (in_array($data['content_type'], ['board_member', 'team_member', 'panel_member'], true)) {
            $rules = [
                'position' => ['nullable', 'string', 'max:160'],
                'display_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
                'photo_url' => ['nullable', 'string', 'max:2048', $this->safeProfileImageRule()],
                'linkedin_url' => [
                    'nullable',
                    'string',
                    'max:2048',
                    function (string $attribute, mixed $value, \Closure $fail): void {
                        if ($value === null || $value === '') return;
                        $host = strtolower((string) parse_url($value, PHP_URL_HOST));
                        $scheme = strtolower((string) parse_url($value, PHP_URL_SCHEME));
                        if (! filter_var($value, FILTER_VALIDATE_URL) || $scheme !== 'https' || ! in_array($host, ['linkedin.com', 'www.linkedin.com'], true)) {
                            $fail('Enter a valid HTTPS LinkedIn profile URL.');
                        }
                    },
                ],
            ];
            if ($data['content_type'] === 'panel_member') {
                $rules['panel_number'] = ['nullable', 'integer', 'min:1', 'max:99'];
            }
        }

        if (isset($rules)) {
            $metadata = Validator::make($data['metadata'] ?? [], $rules)->validate();
            $data['metadata'] = array_merge($data['metadata'] ?? [], $metadata);
            if ($data['content_type'] === 'panel_member') {
                $data['metadata']['panel_number'] = (int) ($data['metadata']['panel_number'] ?? 1);
            }
        }

        if (in_array($data['content_type'], ['privacy_policy', 'terms_of_use', 'disclaimer', 'cookie_notice'], true)
            && $data['status'] === 'published'
            && ($data['metadata']['review_status'] ?? 'draft') !== 'approved') {
            throw ValidationException::withMessages([
                'metadata.review_status' => 'A legal document must be marked Approved before it can be published.',
            ]);
        }

        return $data;
    }


    private function safeResourceUrlRule(): \Closure
    {
        return function (string $attribute, mixed $value, \Closure $fail): void {
            if ($value === null || $value === '') return;
            $scheme = strtolower((string) parse_url($value, PHP_URL_SCHEME));
            $validRemote = filter_var($value, FILTER_VALIDATE_URL) && $scheme === 'https';
            $validLocal = is_string($value)
                && str_starts_with($value, '/')
                && ! str_starts_with($value, '//')
                && ! str_contains($value, '\\')
                && ! preg_match('/[\x00-\x20]/', $value);
            if (! $validRemote && ! $validLocal) {
                $fail('The resource URL must be an HTTPS URL or a local path beginning with a single slash.');
            }
        };
    }

    private function safeProfileImageRule(): \Closure
    {
        return function (string $attribute, mixed $value, \Closure $fail): void {
            if ($value === null || $value === '') return;
            $scheme = strtolower((string) parse_url($value, PHP_URL_SCHEME));
            $validRemote = filter_var($value, FILTER_VALIDATE_URL) && in_array($scheme, ['https'], true);
            $validLocal = is_string($value)
                && str_starts_with($value, '/')
                && ! str_starts_with($value, '//')
                && ! str_contains($value, '\\')
                && ! preg_match('/[\x00-\x20]/', $value);
            if (! $validRemote && ! $validLocal) {
                $fail('The photo URL must be an HTTPS URL or a local path beginning with a single slash.');
            }
        };
    }

    private function assertOrganogramHierarchy(array $data, ?ContentEntry $entry = null): void
    {
        if (($data['content_type'] ?? null) !== 'organogram') {
            return;
        }

        $locale = $data['locale'];
        $slug = $data['slug'];
        $parentSlug = trim((string) ($data['metadata']['parent_slug'] ?? ''));

        if ($entry && $entry->content_type === 'organogram') {
            $existingChildren = ContentEntry::query()
                ->where('content_type', 'organogram')
                ->where('locale', $entry->locale)
                ->get(['id', 'slug', 'status', 'metadata']);

            $children = $existingChildren->filter(
                fn (ContentEntry $candidate): bool => ($candidate->metadata['parent_slug'] ?? null) === $entry->slug
            );

            if ($slug !== $entry->slug && $children->isNotEmpty()) {
                throw ValidationException::withMessages([
                    'slug' => 'This node has child entries. Reassign those children before changing its slug.',
                ]);
            }

            if (($data['status'] ?? 'draft') !== 'published'
                && $children->contains(fn (ContentEntry $child): bool => $child->status === 'published')) {
                throw ValidationException::withMessages([
                    'status' => 'A node with published children must remain published.',
                ]);
            }
        }

        if ($parentSlug === '') {
            return;
        }

        $parent = ContentEntry::query()
            ->where('content_type', 'organogram')
            ->where('locale', $locale)
            ->where('slug', $parentSlug)
            ->first();

        if (! $parent) {
            throw ValidationException::withMessages([
                'metadata.parent_slug' => 'Select an existing parent node in the same language.',
            ]);
        }

        if ($entry && $parent->is($entry)) {
            throw ValidationException::withMessages([
                'metadata.parent_slug' => 'An organogram node cannot report to itself.',
            ]);
        }

        if (($data['status'] ?? 'draft') === 'published' && $parent->status !== 'published') {
            throw ValidationException::withMessages([
                'status' => 'Publish the parent node before publishing this child node.',
            ]);
        }

        $visited = [];
        $cursor = $parent;
        while ($cursor) {
            if ($cursor->slug === $slug || isset($visited[$cursor->id])) {
                throw ValidationException::withMessages([
                    'metadata.parent_slug' => 'This reporting relationship would create a circular organogram.',
                ]);
            }

            $visited[$cursor->id] = true;
            $ancestorSlug = trim((string) ($cursor->metadata['parent_slug'] ?? ''));
            if ($ancestorSlug === '') {
                break;
            }

            $cursor = ContentEntry::query()
                ->where('content_type', 'organogram')
                ->where('locale', $locale)
                ->where('slug', $ancestorSlug)
                ->first();
        }
    }

    private function audit(Request $request, ContentEntry $entry, string $action, array $before, array $after): void
    {
        AdminAuditLog::query()->create([
            'user_id' => $request->user()->id, 'action' => $action, 'subject_type' => 'ContentEntry', 'subject_id' => $entry->id,
            'before_payload' => $before ?: null, 'after_payload' => $after ?: null, 'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500), 'created_at' => now(),
        ]);
    }
}
