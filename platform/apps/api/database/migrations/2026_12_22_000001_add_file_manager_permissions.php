<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $permissions = [
            ['code' => 'files.view', 'module' => 'files', 'name' => 'View central file manager'],
            ['code' => 'files.client_documents.view', 'module' => 'files', 'name' => 'View client vault documents'],
        ];

        foreach ($permissions as $permission) {
            DB::table('permissions')->insertOrIgnore([
                ...$permission,
                'description' => $permission['code'] === 'files.client_documents.view'
                    ? 'View private documents held in client vaults.'
                    : 'View file records allowed by the current staff permissions.',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $rolePermissions = [
            'super_admin' => ['files.view', 'files.client_documents.view'],
            'admin' => ['files.view', 'files.client_documents.view'],
            'intake_officer' => ['files.view'],
            'case_manager' => ['files.view'],
            'compliance_officer' => ['files.view', 'files.client_documents.view'],
            'content_manager' => ['files.view'],
        ];

        $permissionIds = DB::table('permissions')
            ->whereIn('code', ['files.view', 'files.client_documents.view'])
            ->pluck('id', 'code');

        foreach ($rolePermissions as $roleCode => $codes) {
            $roleId = DB::table('roles')->where('code', $roleCode)->value('id');

            if (! $roleId) {
                continue;
            }

            foreach ($codes as $code) {
                $permissionId = $permissionIds[$code] ?? null;

                if ($permissionId) {
                    DB::table('permission_role')->insertOrIgnore([
                        'role_id' => $roleId,
                        'permission_id' => $permissionId,
                    ]);
                }
            }
        }
    }

    public function down(): void
    {
        $permissionIds = DB::table('permissions')
            ->whereIn('code', ['files.view', 'files.client_documents.view'])
            ->pluck('id');

        if ($permissionIds->isNotEmpty()) {
            DB::table('permission_role')->whereIn('permission_id', $permissionIds)->delete();
            DB::table('permissions')->whereIn('id', $permissionIds)->delete();
        }
    }
};
