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
    private const PUBLIC_TYPES = ['insight', 'specialist_capability', 'panel_member', 'board_member', 'team_member', 'mission_value', 'organogram'];

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'type' => ['required', Rule::in(self::PUBLIC_TYPES)],
            'locale' => ['nullable', Rule::in(['en', 'bn'])],
        ]);

        $locale = $filters['locale'] ?? 'en';
        $entries = ContentEntry::query()
            ->where('content_type', $filters['type'])
            ->where('locale', $locale)
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->orderByDesc('published_at')
            ->limit(60)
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
