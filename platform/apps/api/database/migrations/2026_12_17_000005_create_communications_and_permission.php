<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        DB::table('permissions')->insertOrIgnore([
            'code' => 'communications.manage',
            'module' => 'communications',
            'name' => 'Manage category communications',
            'description' => 'Preview recipient categories and send approved email or SMS campaigns.',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $permissionId = DB::table('permissions')->where('code', 'communications.manage')->value('id');
        $roleIds = DB::table('roles')->whereIn('code', ['super_admin', 'admin'])->pluck('id');
        foreach ($roleIds as $roleId) {
            DB::table('permission_role')->insertOrIgnore([
                'role_id' => $roleId,
                'permission_id' => $permissionId,
            ]);
        }

        Schema::create('communication_campaigns', function (Blueprint $table): void {
            $table->id();
            $table->string('reference', 32)->unique();
            $table->string('recipient_category', 48)->index();
            $table->json('channels');
            $table->string('subject', 220)->nullable();
            $table->longText('message');
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->string('status', 20)->default('sending')->index();
            $table->unsignedInteger('total_recipients')->default(0);
            $table->unsignedInteger('sent_count')->default(0);
            $table->unsignedInteger('failed_count')->default(0);
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();
            $table->index(['recipient_category', 'created_at']);
        });

        Schema::create('communication_deliveries', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('campaign_id')->constrained('communication_campaigns')->cascadeOnDelete();
            $table->string('channel', 12);
            $table->string('recipient_masked', 190);
            $table->string('status', 16)->index();
            $table->string('failure_code', 80)->nullable();
            $table->timestamp('attempted_at')->nullable();
            $table->timestamps();
            $table->index(['campaign_id', 'channel', 'status'], 'communication_delivery_campaign_status_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('communication_deliveries');
        Schema::dropIfExists('communication_campaigns');

        $permissionId = DB::table('permissions')->where('code', 'communications.manage')->value('id');
        if ($permissionId) {
            DB::table('permission_role')->where('permission_id', $permissionId)->delete();
            DB::table('permissions')->where('id', $permissionId)->delete();
        }
    }
};
