<?php

namespace App\\Http\\Controllers\\Api\\V1\\PublicApi;

use App\\Http\\Controllers\\Controller;
use App\\Models\\ContentEntry;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
use Illuminate\\Validation\\Rule;

class PublicContentController extends Controller
{
    private const PUBLIC_TYPES = ['insight', 'specialist_capability', 'panel_member', 'board_member', 'team_member', 'mission_value'];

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

        return response()->json(['data' => $entries]);
    }
}
