<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ai_provider_profiles', function (Blueprint $table): void {
            $table->id();
            $table->string('label', 120);
            $table->string('driver', 40)->default('openai_compatible');
            $table->string('base_url', 500);
            $table->string('model', 180);
            $table->text('api_key')->nullable();
            $table->boolean('is_enabled')->default(false)->index();
            $table->boolean('is_default')->default(false)->index();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('ai_agent_profiles', function (Blueprint $table): void {
            $table->id();
            $table->string('slug', 100)->unique();
            $table->string('name', 160);
            $table->string('agent_type', 48)->default('public_information');
            $table->string('description', 500)->nullable();
            $table->foreignId('provider_profile_id')->nullable()
                ->constrained('ai_provider_profiles')->nullOnDelete();
            $table->boolean('is_enabled')->default(false)->index();
            $table->json('config')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('ai_activity_logs', function (Blueprint $table): void {
            $table->id();
            $table->uuid('correlation_id')->index();
            $table->string('agent_slug', 100)->index();
            $table->string('provider_label', 120)->nullable();
            $table->string('model', 180)->nullable();
            $table->string('status', 24)->index();
            $table->string('data_scope', 24)->default('public_only')->index();
            $table->string('locale', 5)->nullable();
            $table->unsignedInteger('duration_ms')->default(0);
            $table->unsignedInteger('prompt_tokens')->default(0);
            $table->unsignedInteger('completion_tokens')->default(0);
            $table->unsignedInteger('total_tokens')->default(0);
            $table->decimal('estimated_cost', 14, 8)->nullable();
            $table->string('error_code', 80)->nullable();
            $table->char('ip_hash', 64)->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->index(['agent_slug', 'created_at']);
            $table->index(['status', 'created_at']);
        });

        DB::table('permissions')->insertOrIgnore([
            'code' => 'ai.manage',
            'module' => 'ai',
            'name' => 'Manage AI services',
            'description' => 'Manage approved AI providers, agent availability, public knowledge sources and AI activity records.',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $permissionId = DB::table('permissions')->where('code', 'ai.manage')->value('id');
        $roleIds = DB::table('roles')->whereIn('code', ['super_admin', 'admin'])->pluck('id');
        foreach ($roleIds as $roleId) {
            DB::table('permission_role')->insertOrIgnore([
                'role_id' => $roleId,
                'permission_id' => $permissionId,
            ]);
        }

        DB::table('ai_agent_profiles')->insertOrIgnore([
            'slug' => 'public_mediation_assistant',
            'name' => 'Public Mediation Assistant',
            'agent_type' => 'public_information',
            'description' => 'Bilingual assistant for general information from published LLCA website content.',
            'is_enabled' => false,
            'config' => json_encode([
                'knowledge_types' => ['faq', 'resource', 'publication', 'announcement'],
                'max_history_messages' => 6,
                'max_knowledge_sources' => 8,
                'data_scope' => 'public_only',
                'external_actions' => false,
                'legal_advice' => false,
            ], JSON_THROW_ON_ERROR),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_activity_logs');
        Schema::dropIfExists('ai_agent_profiles');
        Schema::dropIfExists('ai_provider_profiles');

        $permissionId = DB::table('permissions')->where('code', 'ai.manage')->value('id');
        if ($permissionId) {
            DB::table('permission_role')->where('permission_id', $permissionId)->delete();
            DB::table('permissions')->where('id', $permissionId)->delete();
        }
    }
};
