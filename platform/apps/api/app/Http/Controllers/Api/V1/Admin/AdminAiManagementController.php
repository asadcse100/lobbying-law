<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use App\Models\AiActivityLog;
use App\Models\AiAgentProfile;
use App\Models\AiProviderProfile;
use App\Models\ContentEntry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

class AdminAiManagementController extends Controller
{
    private const KNOWLEDGE_TYPES = ['faq', 'resource', 'publication', 'announcement'];

    public function overview(): JsonResponse
    {
        return response()->json(['data' => [
            'agents_total' => AiAgentProfile::count(),
            'agents_enabled' => AiAgentProfile::where('is_enabled', true)->count(),
            'providers_total' => AiProviderProfile::count(),
            'providers_enabled' => AiProviderProfile::where('is_enabled', true)->count(),
            'knowledge_sources' => ContentEntry::whereIn('content_type', self::KNOWLEDGE_TYPES)
                ->where('status', 'published')->whereNotNull('published_at')->count(),
            'runs_total' => AiActivityLog::count(),
            'runs_failed' => AiActivityLog::whereIn('status', ['failed', 'blocked'])->count(),
            'tokens_total' => (int) AiActivityLog::sum('total_tokens'),
            'recent_activity' => AiActivityLog::latest('created_at')->limit(8)->get([
                'id', 'correlation_id', 'agent_slug', 'provider_label', 'model',
                'status', 'total_tokens', 'duration_ms', 'created_at',
            ]),
            'runtime' => $this->runtimeHealth(),
        ]]);
    }

    public function providers(): JsonResponse
    {
        return response()->json(['data' => AiProviderProfile::orderByDesc('is_default')
            ->orderBy('label')->get()->map(fn (AiProviderProfile $p) => $this->providerPayload($p))]);
    }

    public function storeProvider(Request $request): JsonResponse
    {
        $data = $request->validate([
            'label' => ['required', 'string', 'min:2', 'max:120'],
            'base_url' => ['required', 'string', 'max:500'],
            'model' => ['required', 'string', 'min:1', 'max:180'],
            'api_key' => ['required', 'string', 'min:1', 'max:2000'],
            'is_enabled' => ['sometimes', 'boolean'],
            'is_default' => ['sometimes', 'boolean'],
        ]);
        $baseUrl = $this->normaliseProviderUrl($data['base_url']);
        $this->validateProviderUrl($baseUrl);

        $provider = new AiProviderProfile([
            'label' => trim($data['label']),
            'driver' => 'openai_compatible',
            'base_url' => $baseUrl,
            'model' => trim($data['model']),
            'api_key' => trim($data['api_key']),
            'is_enabled' => (bool) ($data['is_enabled'] ?? false),
            'is_default' => (bool) ($data['is_default'] ?? false),
            'created_by' => $request->user()->id,
            'updated_by' => $request->user()->id,
        ]);

        if ($provider->is_default && ! $provider->is_enabled) {
            throw ValidationException::withMessages(['is_default' => 'A disabled provider cannot be the default provider.']);
        }

        DB::transaction(function () use ($provider): void {
            if ($provider->is_default) AiProviderProfile::query()->update(['is_default' => false]);
            $provider->save();
        });

        $this->audit($request, 'ai.provider.created', $provider, [
            'label' => $provider->label, 'model' => $provider->model,
            'base_url' => $provider->base_url, 'is_enabled' => $provider->is_enabled,
            'is_default' => $provider->is_default, 'api_key_configured' => true,
        ]);

        return response()->json(['message' => 'AI provider created.', 'data' => $this->providerPayload($provider->fresh())], 201);
    }

    public function updateProvider(Request $request, AiProviderProfile $provider): JsonResponse
    {
        $data = $request->validate([
            'label' => ['sometimes', 'string', 'min:2', 'max:120'],
            'base_url' => ['sometimes', 'string', 'max:500'],
            'model' => ['sometimes', 'string', 'min:1', 'max:180'],
            'api_key' => ['sometimes', 'nullable', 'string', 'min:1', 'max:2000'],
            'clear_api_key' => ['sometimes', 'boolean'],
            'is_enabled' => ['sometimes', 'boolean'],
            'is_default' => ['sometimes', 'boolean'],
        ]);

        $before = [
            'label' => $provider->label, 'model' => $provider->model,
            'base_url' => $provider->base_url, 'is_enabled' => $provider->is_enabled,
            'is_default' => $provider->is_default,
        ];

        $baseUrl = $this->normaliseProviderUrl($data['base_url'] ?? $provider->base_url);
        $this->validateProviderUrl($baseUrl);

        $provider->label = trim($data['label'] ?? $provider->label);
        $provider->base_url = $baseUrl;
        $provider->model = trim($data['model'] ?? $provider->model);
        $provider->is_enabled = (bool) ($data['is_enabled'] ?? $provider->is_enabled);
        $provider->is_default = (bool) ($data['is_default'] ?? $provider->is_default);
        if (filled($data['api_key'] ?? null)) $provider->api_key = trim($data['api_key']);
        if (($data['clear_api_key'] ?? false) === true) $provider->api_key = null;
        $provider->updated_by = $request->user()->id;

        if ($provider->is_default && ! $provider->is_enabled) {
            throw ValidationException::withMessages(['is_default' => 'A disabled provider cannot be the default provider.']);
        }
        if ($provider->is_enabled && blank($provider->api_key)) {
            throw ValidationException::withMessages(['api_key' => 'Set an API key before enabling this provider.']);
        }
        if (! $provider->is_enabled && $provider->agents()->where('is_enabled', true)->exists()) {
            throw ValidationException::withMessages([
                'is_enabled' => 'This provider is assigned to an enabled agent. Disable or reassign the agent first.',
            ]);
        }
        if (blank($provider->api_key) && $provider->agents()->where('is_enabled', true)->exists()) {
            throw ValidationException::withMessages([
                'clear_api_key' => 'This provider is assigned to an enabled agent. Disable or reassign the agent before clearing its API key.',
            ]);
        }

        DB::transaction(function () use ($provider): void {
            if ($provider->is_default) {
                AiProviderProfile::where('id', '!=', $provider->id)->update(['is_default' => false]);
            }
            $provider->save();
        });

        $this->audit($request, 'ai.provider.updated', $provider, [
            'before' => $before,
            'after' => [
                'label' => $provider->label, 'model' => $provider->model,
                'base_url' => $provider->base_url, 'is_enabled' => $provider->is_enabled,
                'is_default' => $provider->is_default, 'api_key_configured' => filled($provider->api_key),
            ],
            'api_key_changed' => filled($data['api_key'] ?? null) || (bool) ($data['clear_api_key'] ?? false),
        ]);

        return response()->json(['message' => 'AI provider updated.', 'data' => $this->providerPayload($provider->fresh())]);
    }

    public function deleteProvider(Request $request, AiProviderProfile $provider): JsonResponse
    {
        if ($provider->agents()->exists()) {
            return response()->json(['message' => 'Reassign the agent before deleting this provider.'], 422);
        }
        $before = ['label' => $provider->label, 'model' => $provider->model, 'is_enabled' => $provider->is_enabled];
        $provider->delete();
        $this->audit($request, 'ai.provider.deleted', $provider, $before);
        return response()->json(['message' => 'AI provider deleted.']);
    }

    public function testProvider(AiProviderProfile $provider): JsonResponse
    {
        abort_unless($provider->is_enabled, 422, 'Enable the provider before testing its connection.');
        abort_if(blank($provider->api_key), 422, 'The provider API key is not configured.');

        try {
            $response = Http::acceptJson()->withToken($provider->api_key)
                ->connectTimeout(5)->timeout(12)->withOptions(['allow_redirects' => false])
                ->get(rtrim($provider->base_url, '/') . '/models');
            if (! $response->successful()) {
                return response()->json(['data' => ['ok' => false], 'message' => 'Provider rejected the connection test.'], 422);
            }
            $models = collect($response->json('data', []))->pluck('id')->filter()->take(30)->values();
            return response()->json(['data' => [
                'ok' => true,
                'selected_model_available' => $models->contains($provider->model),
                'model_count' => $models->count(),
            ], 'message' => 'Provider endpoint responded successfully.']);
        } catch (\Throwable) {
            return response()->json(['data' => ['ok' => false], 'message' => 'Could not reach the approved provider host.'], 422);
        }
    }

    public function agents(): JsonResponse
    {
        return response()->json(['data' => AiAgentProfile::with('providerProfile:id,label,model,is_enabled')
            ->orderBy('name')->get()->map(fn (AiAgentProfile $a) => [
                'id' => $a->id, 'slug' => $a->slug, 'name' => $a->name,
                'agent_type' => $a->agent_type, 'description' => $a->description,
                'is_enabled' => $a->is_enabled, 'provider_profile_id' => $a->provider_profile_id,
                'provider' => $a->providerProfile ? [
                    'id' => $a->providerProfile->id, 'label' => $a->providerProfile->label,
                    'model' => $a->providerProfile->model, 'is_enabled' => $a->providerProfile->is_enabled,
                ] : null,
                'config' => $a->config,
            ])]);
    }

    public function updateAgent(Request $request, AiAgentProfile $agent): JsonResponse
    {
        $data = $request->validate([
            'is_enabled' => ['sometimes', 'boolean'],
            'provider_profile_id' => ['sometimes', 'nullable', 'integer', 'exists:ai_provider_profiles,id'],
        ]);
        $providerId = array_key_exists('provider_profile_id', $data) ? $data['provider_profile_id'] : $agent->provider_profile_id;

        if (($data['is_enabled'] ?? $agent->is_enabled) && $agent->slug === 'public_mediation_assistant') {
            $provider = $providerId ? AiProviderProfile::find($providerId) : AiProviderProfile::where('is_default', true)->first();
            if (! $provider || ! $provider->is_enabled || blank($provider->api_key)) {
                throw ValidationException::withMessages(['provider_profile_id' => 'Configure and enable a provider before enabling this assistant.']);
            }
        }

        $before = ['is_enabled' => $agent->is_enabled, 'provider_profile_id' => $agent->provider_profile_id];
        $agent->provider_profile_id = $providerId;
        if (array_key_exists('is_enabled', $data)) $agent->is_enabled = (bool) $data['is_enabled'];
        $agent->updated_by = $request->user()->id;
        $agent->save();

        $this->audit($request, 'ai.agent.updated', $agent, [
            'before' => $before,
            'after' => ['is_enabled' => $agent->is_enabled, 'provider_profile_id' => $agent->provider_profile_id],
        ]);

        return response()->json(['message' => 'AI agent updated.', 'data' => [
            'id' => $agent->id, 'slug' => $agent->slug, 'is_enabled' => $agent->is_enabled,
        ]]);
    }

    public function knowledge(): JsonResponse
    {
        $entries = ContentEntry::whereIn('content_type', self::KNOWLEDGE_TYPES)
            ->where('status', 'published')->whereNotNull('published_at')
            ->latest('published_at')->limit(100)
            ->get(['id', 'content_type', 'locale', 'slug', 'title', 'excerpt', 'published_at']);

        return response()->json([
            'data' => $entries->map(fn (ContentEntry $e) => [
                'id' => $e->id, 'type' => $e->content_type, 'locale' => $e->locale,
                'slug' => $e->slug, 'title' => $e->title, 'excerpt' => $e->excerpt,
                'published_at' => $e->published_at, 'edit_url' => '/admin/cms',
            ]),
            'meta' => ['source' => 'published_cms', 'limit' => 100],
        ]);
    }

    public function activity(Request $request): JsonResponse
    {
        $rows = AiActivityLog::latest('created_at')->paginate(min(max((int) $request->integer('per_page', 25), 1), 100));
        return response()->json([
            'data' => $rows->items(),
            'meta' => [
                'current_page' => $rows->currentPage(), 'last_page' => $rows->lastPage(),
                'per_page' => $rows->perPage(), 'total' => $rows->total(),
                'tokens_total' => (int) AiActivityLog::sum('total_tokens'),
                'failed_total' => AiActivityLog::whereIn('status', ['failed', 'blocked'])->count(),
            ],
        ]);
    }

    public function security(): JsonResponse
    {
        $runtime = $this->runtimeHealth();
        $agent = AiAgentProfile::where('slug', 'public_mediation_assistant')->first();
        return response()->json(['data' => [
            'public_assistant_enabled_in_admin' => (bool) $agent?->is_enabled,
            'runtime_gate_enabled' => (bool) ($runtime['public_assistant_enabled'] ?? false),
            'runtime_reachable' => (bool) ($runtime['reachable'] ?? false),
            'provider_configured' => AiProviderProfile::where('is_enabled', true)->whereNotNull('api_key')->exists(),
            'data_scope' => 'public_only', 'conversation_persistence' => false,
            'case_data_access' => false, 'client_document_access' => false,
            'external_actions' => false,
            'checks' => [
                'published_cms_only' => true, 'personal_data_screening' => true,
                'private_ai_service' => true, 'human_controlled_case_decisions' => true,
                'no_public_case_access' => true,
            ],
            'release_note' => 'Both the Admin agent switch and private runtime environment gate must be enabled. Complete legal, compliance and privacy approval before activation.',
        ]]);
    }

    private function validateProviderUrl(string $url): void
    {
        $p = parse_url($url);
        $scheme = strtolower((string) ($p['scheme'] ?? ''));
        $host = strtolower((string) ($p['host'] ?? ''));
        $path = rtrim((string) ($p['path'] ?? ''), '/');
        if (! in_array($scheme, ['https', 'http'], true) || $host === ''
            || isset($p['user']) || isset($p['pass']) || isset($p['query']) || isset($p['fragment'])
            || $path !== '/v1') {
            throw ValidationException::withMessages(['base_url' => 'Use an OpenAI-compatible base URL ending in /v1 without embedded credentials or query strings.']);
        }

        $local = app()->environment(['local', 'testing'])
            && in_array($host, ['localhost', '127.0.0.1', 'host.docker.internal'], true);
        $allowed = in_array($host, (array) config('services.ai.allowed_provider_hosts', ['api.openai.com']), true);
        if ((! $local && $scheme !== 'https') || (! $local && ! $allowed)) {
            throw ValidationException::withMessages(['base_url' => 'This provider host is not allowlisted. Add it to AI_ALLOWED_PROVIDER_HOSTS on the server first.']);
        }
    }

    private function normaliseProviderUrl(string $url): string
    {
        $url = rtrim(trim($url), '/');
        return str_ends_with($url, '/v1') ? $url : $url . '/v1';
    }

    private function providerPayload(AiProviderProfile $p): array
    {
        return [
            'id' => $p->id, 'label' => $p->label, 'driver' => $p->driver,
            'base_url' => $p->base_url, 'model' => $p->model,
            'is_enabled' => $p->is_enabled, 'is_default' => $p->is_default,
            'api_key_configured' => filled($p->api_key),
            'api_key_masked' => filled($p->api_key) ? '••••••••' : null,
            'updated_at' => $p->updated_at,
        ];
    }

    private function runtimeHealth(): array
    {
        try {
            $r = Http::acceptJson()->connectTimeout(2)->timeout(4)
                ->get(rtrim((string) config('services.ai.url'), '/') . '/health');
            return $r->successful() ? array_merge(['reachable' => true], $r->json()) : ['reachable' => false];
        } catch (\Throwable) {
            return ['reachable' => false];
        }
    }

    private function audit(Request $request, string $action, object $subject, array $payload): void
    {
        AdminAuditLog::create([
            'user_id' => $request->user()->id, 'action' => $action,
            'subject_type' => get_class($subject), 'subject_id' => $subject->id ?? null,
            'before_payload' => null, 'after_payload' => $payload,
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
            'created_at' => now(),
        ]);
    }
}
