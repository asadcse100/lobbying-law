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
use Illuminate\Validation\Rule;

class AdminContentController extends Controller
{
    private const CONTENT_TYPES = ['page', 'insight', 'faq', 'announcement', 'specialist_capability', 'panel_member', 'board_member', 'team_member', 'mission_value', 'organogram'];

    private function permissionFor(string $type): string
    {
        return $type === 'page' ? 'cms.pages.manage' : 'cms.content.manage';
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

        $entries = ContentEntry::query()
            ->when(! $canPages, fn ($q) => $q->where('content_type', '!=', 'page'))
            ->when(! $canContent, fn ($q) => $q->where('content_type', 'page'))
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

        return $request->validate([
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
