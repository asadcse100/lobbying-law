<?php
namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminSettingsController extends Controller
{
    private const GROUP_PERMISSIONS = [
        'general' => 'settings.general.manage',
        'contact' => 'settings.general.manage',
        'branding' => 'settings.general.manage',
        'seo' => 'settings.general.manage',
        'notifications' => 'settings.general.manage',
        'security' => 'settings.security.manage',
        'integrations' => 'settings.integrations.manage',
    ];

    public function index(Request $request): JsonResponse
    {
        $allowedGroups = array_keys(array_filter(self::GROUP_PERMISSIONS, fn (string $permission): bool => $request->user()->hasPermissionTo($permission)));
        $permissions = [];
        foreach (self::GROUP_PERMISSIONS as $permission) {
            if ($request->user()->hasPermissionTo($permission)) $permissions[] = $permission;
        }
        $permissions = array_values(array_unique($permissions));
        $settings = SiteSetting::query()
            ->whereIn('group', $allowedGroups)
            ->orderBy('group')->orderBy('setting_key')->get()
            ->groupBy('group')
            ->map(fn ($items) => $items->mapWithKeys(fn (SiteSetting $item) => [
                $item->setting_key => ['value' => $item->value, 'is_public' => $item->is_public],
            ]));

        return response()->json(['data' => $settings, 'meta' => ['groups' => $allowedGroups, 'permissions' => $permissions]]);
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'settings' => ['required', 'array', 'min:1', 'max:40'],
            'settings.*' => ['nullable'],
        ]);
        $changed = [];

        DB::transaction(function () use ($request, $data, &$changed): void {
            foreach ($data['settings'] as $key => $value) {
                $setting = SiteSetting::query()->where('setting_key', $key)->lockForUpdate()->first();
                abort_unless($setting, 404, 'Unknown site setting.');
                $requiredPermission = self::GROUP_PERMISSIONS[$setting->group] ?? null;
                abort_unless($requiredPermission !== null && $request->user()->hasPermissionTo($requiredPermission), 403, 'You do not have permission to update this settings group.');

                $before = $setting->value;
                $setting->value = $value;
                $setting->save();
                $changed[] = $key;

                AdminAuditLog::query()->create([
                    'user_id' => $request->user()->id,
                    'action' => 'site_setting.updated',
                    'subject_type' => 'SiteSetting',
                    'subject_id' => $setting->id,
                    'before_payload' => ['key' => $key, 'value' => $before],
                    'after_payload' => ['key' => $key, 'value' => $value],
                    'ip_address' => $request->ip(),
                    'user_agent' => substr((string) $request->userAgent(), 0, 500),
                    'created_at' => now(),
                ]);
            }
        });

        return response()->json(['message' => 'Settings saved.', 'data' => ['updated' => $changed]]);
    }
}
