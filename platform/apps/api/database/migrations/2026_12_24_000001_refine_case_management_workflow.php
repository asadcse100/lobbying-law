<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('case_parties', function (Blueprint $table): void {
            $table->boolean('is_institution')->default(false)->after('party_type');
        });

        DB::table('case_parties')
            ->where(function ($query): void {
                $query->whereIn('party_type', ['bank', 'finance_company', 'government'])
                    ->orWhereNotNull('organization_id');
            })
            ->update(['is_institution' => true]);

        DB::table('permissions')->insertOrIgnore([
            'code' => 'cases.file',
            'module' => 'cases',
            'name' => 'File a new case',
            'description' => 'Create a formal case from an eligible screened intake request.',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $permissionId = DB::table('permissions')->where('code', 'cases.file')->value('id');

        foreach (['admin', 'intake_officer', 'case_manager', 'mediator_coordinator'] as $roleCode) {
            $roleId = DB::table('roles')->where('code', $roleCode)->value('id');

            if ($roleId && $permissionId) {
                DB::table('permission_role')->insertOrIgnore([
                    'role_id' => $roleId,
                    'permission_id' => $permissionId,
                ]);
            }
        }

        $caseViewId = DB::table('permissions')->where('code', 'cases.view')->value('id');
        $intakeOfficerId = DB::table('roles')->where('code', 'intake_officer')->value('id');

        if ($caseViewId && $intakeOfficerId) {
            DB::table('permission_role')->insertOrIgnore([
                'role_id' => $intakeOfficerId,
                'permission_id' => $caseViewId,
            ]);
        }
    }

    public function down(): void
    {
        $permissionId = DB::table('permissions')->where('code', 'cases.file')->value('id');

        if ($permissionId) {
            DB::table('permission_role')->where('permission_id', $permissionId)->delete();
            DB::table('permissions')->where('id', $permissionId)->delete();
        }

        $caseViewId = DB::table('permissions')->where('code', 'cases.view')->value('id');
        $intakeOfficerId = DB::table('roles')->where('code', 'intake_officer')->value('id');

        if ($caseViewId && $intakeOfficerId) {
            DB::table('permission_role')
                ->where('role_id', $intakeOfficerId)
                ->where('permission_id', $caseViewId)
                ->delete();
        }

        Schema::table('case_parties', function (Blueprint $table): void {
            $table->dropColumn('is_institution');
        });
    }
};
