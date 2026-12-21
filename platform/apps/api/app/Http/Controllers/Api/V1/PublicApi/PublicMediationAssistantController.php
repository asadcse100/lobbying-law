<?php

namespace App\Http\Controllers\Api\V1\PublicApi;

use App\Http\Controllers\Controller;
use App\Models\AiActivityLog;
use App\Models\AiAgentProfile;
use App\Models\AiProviderProfile;
use App\Models\ContentEntry;
use App\Services\HtmlContentSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class PublicMediationAssistantController extends Controller
{
    private const KNOWLEDGE_TYPES = ['faq', 'resource', 'publication', 'announcement'];

    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'message' => ['required', 'string', 'min:3', 'max:1200'],
            'locale' => ['required', Rule::in(['en', 'bn'])],
            'history' => ['sometimes', 'array', 'max:6'],
            'history.*.role' => ['required', Rule::in(['user', 'assistant'])],
            'history.*.content' => ['required', 'string', 'min:1', 'max:1200'],
        ]);

        $startedAt = microtime(true);
        $correlationId = (string) Str::uuid();
        $message = trim($validated['message']);
        $history = $validated['history'] ?? [];

        if ($this->containsSensitiveDetails($message) || $this->historyContainsSensitiveDetails($history)) {
            $this->recordActivity($request, $correlationId, 'blocked', $validated['locale'], null, null, 0, 0, 0, 'privacy_filter');

            return response()->json([
                'message' => $validated['locale'] === 'bn'
                    ? 'নিরাপত্তার কারণে ব্যক্তিগত বা কেস-সংক্রান্ত তথ্য প্রক্রিয়া করা হয়নি। অনুগ্রহ করে নাম, ফোন, ইমেইল, ঋণ/ব্যাংক হিসাব, কেস নম্বর বা বিরোধের গোপন বিবরণ শেয়ার করবেন না। সাধারণ Mediation তথ্য জানতে প্রশ্নটি নতুন করে লিখুন অথবা সরাসরি LLCA-এর সঙ্গে যোগাযোগ করুন।'
                    : 'For privacy and security, personal or case-specific information was not processed. Please do not share names, phone numbers, email addresses, loan or bank account details, case references or confidential dispute facts. Ask a general mediation question or contact LLCA directly.',
            ], 422);
        }

        $agent = AiAgentProfile::query()
            ->with('providerProfile')
            ->where('slug', 'public_mediation_assistant')
            ->first();

        if (! $agent || ! $agent->is_enabled) {
            $this->recordActivity($request, $correlationId, 'blocked', $validated['locale'], null, null, 0, 0, 0, 'agent_disabled');

            return response()->json([
                'message' => 'The mediation assistant is not currently enabled. Please contact LLCA directly.',
            ], 503);
        }

        $provider = $agent->providerProfile;
        if (! $provider) {
            $provider = AiProviderProfile::query()->where('is_default', true)->first();
        }

        if (! $provider || ! $provider->is_enabled || blank($provider->api_key)) {
            $this->recordActivity($request, $correlationId, 'failed', $validated['locale'], null, null, 0, 0, 0, 'provider_unavailable');

            return response()->json([
                'message' => 'The mediation assistant is not configured yet. Please contact LLCA directly.',
            ], 503);
        }

        $serviceUrl = rtrim((string) config('services.ai.url'), '/');
        $serviceToken = (string) config('services.ai.internal_token');

        if ($serviceUrl === '' || $serviceToken === '') {
            $this->recordActivity($request, $correlationId, 'failed', $validated['locale'], $provider->label, $provider->model, 0, 0, 0, 'ai_service_not_configured');

            return response()->json([
                'message' => 'The mediation assistant is not configured yet. Please contact LLCA directly.',
            ], 503);
        }

        $knowledge = $this->publicKnowledge($message, $validated['locale']);

        try {
            $response = Http::acceptJson()
                ->withToken($serviceToken)
                ->connectTimeout(5)
                ->timeout((int) config('services.ai.timeout', 35))
                ->post($serviceUrl . '/internal/v1/public/mediation-assistant', [
                    'message' => $message,
                    'locale' => $validated['locale'],
                    'provider' => [
                        'base_url' => $provider->base_url,
                        'api_key' => $provider->api_key,
                        'model' => $provider->model,
                    ],
                    'history' => array_map(
                        fn (array $item): array => [
                            'role' => $item['role'],
                            'content' => trim($item['content']),
                        ],
                        $history
                    ),
                    'knowledge' => $knowledge,
                ]);
        } catch (\Throwable) {
            $this->recordActivity($request, $correlationId, 'failed', $validated['locale'], $provider->label, $provider->model, $this->duration($startedAt), 0, 0, 'ai_service_unreachable');

            return response()->json([
                'message' => 'The mediation assistant is temporarily unavailable. Please contact LLCA directly.',
            ], 503);
        }

        if (! $response->successful()) {
            $this->recordActivity($request, $correlationId, 'failed', $validated['locale'], $provider->label, $provider->model, $this->duration($startedAt), 0, 0, 'ai_generation_failed');

            return response()->json([
                'message' => 'The mediation assistant is temporarily unavailable. Please contact LLCA directly.',
            ], $response->status() === 503 ? 503 : 502);
        }

        $payload = $response->json();

        if (! is_array($payload) || ! is_string($payload['answer'] ?? null)) {
            $this->recordActivity($request, $correlationId, 'failed', $validated['locale'], $provider->label, $provider->model, $this->duration($startedAt), 0, 0, 'invalid_ai_response');

            return response()->json([
                'message' => 'The mediation assistant returned an invalid response. Please contact LLCA directly.',
            ], 502);
        }

        $usage = is_array($payload['usage'] ?? null) ? $payload['usage'] : [];
        $promptTokens = max(0, (int) ($usage['prompt_tokens'] ?? 0));
        $completionTokens = max(0, (int) ($usage['completion_tokens'] ?? 0));
        $totalTokens = max(0, (int) ($usage['total_tokens'] ?? ($promptTokens + $completionTokens)));
        $duration = $this->duration($startedAt);

        $this->recordActivity(
            $request,
            $correlationId,
            'completed',
            $validated['locale'],
            $provider->label,
            $provider->model,
            $duration,
            $promptTokens,
            $completionTokens,
            null,
            $totalTokens
        );

        return response()->json([
            'data' => [
                'answer' => $payload['answer'],
                'sources' => $payload['sources'] ?? [],
                'disclaimer' => $payload['disclaimer'] ?? (
                    $validated['locale'] === 'bn'
                        ? 'এটি সাধারণ তথ্য, আইনি পরামর্শ নয়।'
                        : 'General information only; not legal advice.'
                ),
            ],
        ]);
    }

    private function containsSensitiveDetails(string $text): bool
    {
        $patterns = [
            '/\b[\w.+-]+@[\w.-]+\.[A-Z]{2,}\b/i',
            '/\b(?:\+?8801[3-9]\d{8}|01[3-9]\d{8})\b/',
            '/\b\d{9,}\b/',
            '/\b(?:nid|national id|passport|loan account|bank account|account number|case reference|case number|my case|my loan|my dispute|client name|borrower name)\b/i',
            '/\bআমার\s*(?:মামলা|কেস|ঋণ|বিরোধ|হিসাব)\b/u',
            '/(?:জাতীয় পরিচয়পত্র|এনআইডি|পাসপোর্ট|ঋণ হিসাব|ব্যাংক হিসাব|মামলার নম্বর|কেস নম্বর|মোবাইল নম্বর)/u',
        ];

        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $text) === 1) {
                return true;
            }
        }

        return false;
    }

    private function historyContainsSensitiveDetails(array $history): bool
    {
        foreach ($history as $item) {
            if (($item['role'] ?? null) === 'user'
                && $this->containsSensitiveDetails((string) ($item['content'] ?? ''))) {
                return true;
            }
        }

        return false;
    }

    private function publicKnowledge(string $message, string $locale): array
    {
        $entries = ContentEntry::query()
            ->whereIn('content_type', self::KNOWLEDGE_TYPES)
            ->whereIn('locale', [$locale, 'en'])
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->orderByRaw('CASE WHEN locale = ? THEN 0 ELSE 1 END', [$locale])
            ->orderByDesc('published_at')
            ->limit(40)
            ->get(['content_type', 'locale', 'slug', 'title', 'excerpt', 'body', 'published_at']);

        $terms = collect(preg_split('/[^\p{L}\p{N}]+/u', mb_strtolower($message)) ?: [])
            ->filter(fn (string $term): bool => mb_strlen($term) >= 3)
            ->unique()
            ->take(14)
            ->values();

        $ranked = $entries->map(function (ContentEntry $entry) use ($terms): array {
            $body = strip_tags(HtmlContentSanitizer::clean((string) $entry->body));
            $excerpt = strip_tags(HtmlContentSanitizer::clean((string) $entry->excerpt));
            $text = trim(preg_replace('/\s+/u', ' ', html_entity_decode(
                trim($entry->title . ' ' . $excerpt . ' ' . $body),
                ENT_QUOTES | ENT_HTML5,
                'UTF-8'
            )) ?? '');

            $normalised = mb_strtolower($text);
            $score = $terms->sum(fn (string $term): int => substr_count($normalised, $term));

            return [
                'score' => $score,
                'title' => $entry->title,
                'content_type' => $entry->content_type,
                'locale' => $entry->locale,
                'slug' => $entry->slug,
                'excerpt' => Str::limit($text, 2200, ''),
            ];
        });

        return $ranked->sortByDesc('score')->take(8)->values()
            ->map(function (array $item, int $index): array {
                $sourceLocale = $item['locale'] === 'bn' ? 'bn' : 'en';
                $path = $item['content_type'] === 'faq'
                    ? '/' . $sourceLocale . '/faq'
                    : '/' . $sourceLocale . '/resources';

                return [
                    'id' => 'S' . ($index + 1),
                    'title' => $item['title'],
                    'content_type' => $item['content_type'],
                    'url' => $path,
                    'excerpt' => $item['excerpt'],
                ];
            })->all();
    }

    private function duration(float $startedAt): int
    {
        return (int) max(0, round((microtime(true) - $startedAt) * 1000));
    }

    private function recordActivity(
        Request $request,
        string $correlationId,
        string $status,
        string $locale,
        ?string $providerLabel,
        ?string $model,
        int $duration,
        int $promptTokens,
        int $completionTokens,
        ?string $errorCode,
        ?int $totalTokens = null
    ): void {
        AiActivityLog::query()->create([
            'correlation_id' => $correlationId,
            'agent_slug' => 'public_mediation_assistant',
            'provider_label' => $providerLabel,
            'model' => $model,
            'status' => $status,
            'data_scope' => 'public_only',
            'locale' => $locale,
            'duration_ms' => $duration,
            'prompt_tokens' => $promptTokens,
            'completion_tokens' => $completionTokens,
            'total_tokens' => $totalTokens ?? ($promptTokens + $completionTokens),
            'estimated_cost' => null,
            'error_code' => $errorCode,
            'ip_hash' => $request->ip()
                ? hash_hmac('sha256', (string) $request->ip(), (string) config('app.key'))
                : null,
            'created_at' => now(),
        ]);
    }
}
