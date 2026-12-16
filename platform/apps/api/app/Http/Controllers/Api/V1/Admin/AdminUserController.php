<?php
namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use App\Models\Organization;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminUserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:120'],
            'role' => ['nullable', 'string', 'exists:roles,code'],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
        ]);

        $users = User::query()
            ->with(['roleDefinition:id,code,name,category','organizations'=>fn($query)=>$query->wherePivotNotNull('accepted_at')->wherePivotNull('revoked_at')->orderBy('name')])
            ->when($filters['search'] ?? null, function ($query, $term): void {
                $query->where(fn ($nested) => $nested->where('name', 'like', '%'.$term.'%')->orWhere('email', 'like', '%'.$term.'%'));
            })
            ->when($filters['role'] ?? null, fn ($query, $role) => $query->where('role', $role))
            ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('is_active', $status === 'active'))
            ->orderBy('name')
            ->paginate(25)
            ->through(fn (User $user): array => [
                'id' => $user->id, 'name' => $user->name, 'email' => $user->email,
                'role' => $user->role, 'role_name' => $user->roleDefinition?->name ?? $user->role,
                'category' => $user->roleDefinition?->category ?? 'external',
                'organization_id' => $user->organizations->first()?->id,
                'organization_name' => $user->organizations->first()?->name,
                'is_active' => $user->is_active,
                'mfa_enabled' => $user->hasEnabledTwoFactorAuthentication() && $user->two_factor_confirmed_at !== null,
                'created_at' => $user->created_at,
            ]);

        return response()->json(['data' => $users]);
    }

    public function roles(Request $request): JsonResponse
    {
        $privilegedManager = in_array($request->user()->role, ['super_admin', 'admin'], true);
        $roles = Role::query()->with('permissions:id,code,module,name')->orderBy('category')->orderBy('name')->get()
            ->filter(fn (Role $role) => $privilegedManager
                ? ($role->category === 'staff' || in_array($role->code, ['partner_user', 'client'], true))
                : in_array($role->code, ['partner_user', 'client'], true))
            ->map(fn (Role $role): array => [
                'code' => $role->code, 'name' => $role->name, 'category' => $role->category,
                'description' => $role->description, 'permissions' => $role->permissions->pluck('code')->values(),
            ])->values();

        $partnerOrganizations = Organization::query()->where('type', 'partner')->where('status', 'active')->orderBy('name')->get(['id', 'name']);
        $clientOrganizations = Organization::query()->where('status', 'active')->where('type', '!=', 'partner')->orderBy('name')->get(['id', 'name']);
        return response()->json(['data' => $roles, 'partner_organizations' => $partnerOrganizations, 'client_organizations' => $clientOrganizations]);
    }

    private function assertCanAssignRole(User $actor, Role $target): void
    {
        if ($actor->role === 'super_admin') return;
        if (in_array($target->code, ['super_admin', 'admin'], true)) {
            abort(403, 'Only a super administrator can assign privileged administrator roles.');
        }
        if ($actor->role === 'admin') return;
        if ($actor->role === 'user_manager' && in_array($target->code, ['client', 'partner_user'], true)) return;
        abort(403, 'Your role is not authorised to assign this account type.');
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:160'],
            'email' => ['required', 'email:rfc', 'max:190', 'unique:users,email'],
            'role' => ['required', 'string', 'exists:roles,code'],
            'password' => ['required', 'string', 'min:14', 'confirmed'],
            'organization_id' => ['nullable', 'integer', 'exists:organizations,id'],
        ]);

        $role = Role::query()->where('code', $data['role'])->firstOrFail();
        $actor = $request->user();

        $this->assertCanAssignRole($actor, $role);

        if ($role->code === 'partner_user') {
            if (empty($data['organization_id'])) {
                return response()->json(['message' => 'A partner organisation is required.', 'errors' => ['organization_id' => ['Select a partner organisation.']]], 422);
            }
            Organization::query()->whereKey($data['organization_id'])->where('type', 'partner')->where('status', 'active')->firstOrFail();
        } elseif ($role->code === 'client' && ! empty($data['organization_id'])) {
            Organization::query()->whereKey($data['organization_id'])->where('status', 'active')->where('type', '!=', 'partner')->firstOrFail();
        } elseif (! empty($data['organization_id'])) {
            return response()->json(['message' => 'Organisation linking is available only for client or partner accounts.', 'errors' => ['organization_id' => ['Remove the organisation for this role.']]], 422);
        }

        $user = DB::transaction(function () use ($request, $data, $role): User {
            $user = User::query()->create([
                'name' => trim($data['name']),
                'email' => Str::lower(trim($data['email'])),
                'password' => $data['password'],
                'role' => $role->code,
                'is_active' => true,
            ]);

            if (in_array($role->code, ['partner_user', 'client'], true) && ! empty($data['organization_id'])) {
                DB::table('organization_user')->updateOrInsert(
                    ['organization_id' => $data['organization_id'], 'user_id' => $user->id],
                    ['membership_role' => $role->code, 'accepted_at' => now(), 'revoked_at' => null, 'created_at' => now(), 'updated_at' => now()],
                );
            }

            $this->writeAudit($request, 'user.created', $user, [], ['email' => $user->email, 'role' => $user->role]);
            return $user;
        });

        return response()->json([
            'message' => 'Account created. The user must enrol in authenticator MFA before protected workspace access.',
            'data' => ['id' => $user->id, 'name' => $user->name, 'email' => $user->email, 'role' => $user->role],
        ], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        if ($request->user()->is($user)) {
            abort(409, 'You cannot change your own role or disable your own account.');
        }
        if ($request->user()->role !== 'super_admin' && in_array($user->role, ['super_admin', 'admin'], true)) {
            abort(403, 'Only a super administrator may modify a privileged administrator account.');
        }

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'min:2', 'max:160'],
            'role' => ['sometimes', 'required', 'string', 'exists:roles,code'],
            'is_active' => ['sometimes', 'required', 'boolean'],
            'organization_id' => ['nullable', 'integer', 'exists:organizations,id'],
        ]);

        $before = ['role' => $user->role, 'is_active' => $user->is_active, 'name' => $user->name];
        $newRole = $data['role'] ?? $user->role;

        $targetRole = Role::query()->where('code', $newRole)->firstOrFail();
        $this->assertCanAssignRole($request->user(), $targetRole);

        DB::transaction(function () use ($request, $user, $data, $newRole, $before): void {
            if (
                (($data['is_active'] ?? $user->is_active) === false || $newRole !== 'super_admin')
                && $user->role === 'super_admin'
            ) {
                $remaining = User::query()->where('role', 'super_admin')->where('is_active', true)->where('id', '!=', $user->id)->lockForUpdate()->count();
                if ($remaining < 1) {
                    abort(409, 'The last active super administrator cannot be disabled or downgraded.');
                }
            }

            if (in_array($newRole, ['partner_user', 'client'], true)) {
                $roleChanged = $newRole !== $user->role;
                $organizationId = $data['organization_id'] ?? ($roleChanged ? null : DB::table('organization_user')
                    ->where('user_id', $user->id)->whereNull('revoked_at')->value('organization_id'));
                if (! $organizationId) {
                    abort(422, 'Select an organisation for this client or partner account.');
                }
                $organizationQuery = Organization::query()->whereKey($organizationId)->where('status', 'active');
                if ($newRole === 'partner_user') {
                    $organizationQuery->where('type', 'partner');
                } else {
                    $organizationQuery->where('type', '!=', 'partner');
                }
                $organizationQuery->firstOrFail();
                DB::table('organization_user')->where('user_id', $user->id)->whereNull('revoked_at')
                    ->where('organization_id', '!=', $organizationId)->update(['revoked_at' => now(), 'updated_at' => now()]);
                DB::table('organization_user')->updateOrInsert(
                    ['organization_id' => $organizationId, 'user_id' => $user->id],
                    ['membership_role' => $newRole, 'accepted_at' => now(), 'revoked_at' => null, 'created_at' => now(), 'updated_at' => now()],
                );
            } elseif (in_array($user->role, ['partner_user', 'client'], true)) {
                DB::table('organization_user')->where('user_id', $user->id)->whereNull('revoked_at')->update(['revoked_at' => now(), 'updated_at' => now()]);
            }

            $user->fill(collect($data)->only(['name', 'is_active'])->all());
            $user->role = $newRole;
            $user->save();
            if (($data['is_active'] ?? true) === false) $user->tokens()->delete();

            $this->writeAudit($request, 'user.updated', $user, $before, ['role' => $user->role, 'is_active' => $user->is_active, 'name' => $user->name]);
        });

        return response()->json(['message' => 'User access updated.', 'data' => [
            'id' => $user->id, 'name' => $user->name, 'email' => $user->email, 'role' => $user->role, 'is_active' => $user->is_active,
        ]]);
    }

    private function writeAudit(Request $request, string $action, User $user, array $before, array $after): void
    {
        \App\Models\AdminAuditLog::query()->create([
            'user_id' => $request->user()->id, 'action' => $action, 'subject_type' => 'User', 'subject_id' => $user->id,
            'before_payload' => $before ?: null, 'after_payload' => $after ?: null,
            'ip_address' => $request->ip(), 'user_agent' => substr((string) $request->userAgent(), 0, 500), 'created_at' => now(),
        ]);
    }
}
