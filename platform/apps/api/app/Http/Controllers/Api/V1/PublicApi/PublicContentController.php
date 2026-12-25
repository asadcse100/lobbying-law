<?php

namespace App\Http\Controllers\Api\V1\PublicApi;

use App\Http\Controllers\Controller;
use App\Models\ContentEntry;
use App\Services\HtmlContentSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PublicContentController extends Controller
{
    private const PUBLIC_TYPES = ['insight', 'faq', 'announcement', 'specialist_capability', 'practice_area', 'case_study', 'credential', 'resource', 'publication', 'career', 'governance', 'panel_member', 'board_member', 'team_member', 'mission_value', 'organogram', 'privacy_policy', 'terms_of_use', 'disclaimer', 'cookie_notice'];

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'type' => ['required', Rule::in(self::PUBLIC_TYPES)],
            'locale' => ['nullable', Rule::in(['en', 'bn'])],
            'slug' => ['nullable', 'string', 'max:160'],
        ]);

        $locale = $filters['locale'] ?? 'en';
        $entries = ContentEntry::query()
            ->where('content_type', $filters['type'])
            ->where('locale', $locale)
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->when($filters['slug'] ?? null, fn ($query, $slug) => $query->where('slug', $slug))
            ->orderByDesc('published_at')
            ->limit(($filters['slug'] ?? null) ? 1 : 60)
            ->get(['id', 'content_type', 'locale', 'slug', 'title', 'excerpt', 'body', 'metadata', 'published_at']);

        $entries->transform(function (ContentEntry $entry): ContentEntry {
            $entry->body = HtmlContentSanitizer::clean($entry->body);
            $metadata = $entry->metadata ?? [];
            $photo = trim((string) ($metadata['photo_url'] ?? ''));
            $photoScheme = strtolower((string) parse_url($photo, PHP_URL_SCHEME));
            $photoIsSafe = ($photoScheme === 'https' && filter_var($photo, FILTER_VALIDATE_URL))
                || ($photo !== '' && str_starts_with($photo, '/') && ! str_starts_with($photo, '//') && ! str_contains($photo, '\\'));
            if ($photo !== '' && ! $photoIsSafe) {
                unset($metadata['photo_url']);
            }

            $coverImage = trim((string) ($metadata['cover_image'] ?? ''));
            $coverScheme = strtolower((string) parse_url($coverImage, PHP_URL_SCHEME));
            $coverIsSafe = ($coverScheme === 'https' && filter_var($coverImage, FILTER_VALIDATE_URL))
                || ($coverImage !== '' && str_starts_with($coverImage, '/') && ! str_starts_with($coverImage, '//') && ! str_contains($coverImage, '\\'));
            if ($coverImage !== '' && ! $coverIsSafe) {
                unset($metadata['cover_image']);
            }

            foreach (['video_url', 'youtube_url', 'embed_url', 'download_url', 'file_url', 'link_url'] as $urlKey) {
                $candidateUrl = trim((string) ($metadata[$urlKey] ?? ''));
                if ($candidateUrl === '') {
                    continue;
                }
                $scheme = strtolower((string) parse_url($candidateUrl, PHP_URL_SCHEME));
                $validRemote = $scheme === 'https' && filter_var($candidateUrl, FILTER_VALIDATE_URL);
                $validLocal = str_starts_with($candidateUrl, '/')
                    && ! str_starts_with($candidateUrl, '//')
                    && ! str_contains($candidateUrl, '\\')
                    && ! preg_match('/[\x00-\x20]/', $candidateUrl);
                if (! $validRemote && ! $validLocal) {
                    unset($metadata[$urlKey]);
                }
            }

            $linkedin = trim((string) ($metadata['linkedin_url'] ?? ''));
            $linkedinHost = strtolower((string) parse_url($linkedin, PHP_URL_HOST));
            $linkedinIsSafe = filter_var($linkedin, FILTER_VALIDATE_URL)
                && strtolower((string) parse_url($linkedin, PHP_URL_SCHEME)) === 'https'
                && in_array($linkedinHost, ['linkedin.com', 'www.linkedin.com'], true);
            if ($linkedin !== '' && ! $linkedinIsSafe) {
                unset($metadata['linkedin_url']);
            }
            $entry->metadata = $metadata;

            return $entry;
        });

        return response()->json(['data' => $entries]);
    }
}
