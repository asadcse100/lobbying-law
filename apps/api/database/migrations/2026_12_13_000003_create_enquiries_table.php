<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('enquiries', function (Blueprint $table): void {
            $table->id();
            $table->string('reference', 32)->unique();
            $table->string('name', 160);
            $table->string('email');
            $table->string('phone', 40)->nullable();
            $table->string('organization', 180)->nullable();
            $table->string('country', 100)->nullable();
            $table->string('service_category', 60)->index();
            $table->text('message');
            $table->string('preferred_language', 2)->default('en');
            $table->timestampTz('privacy_consent_at');
            $table->string('privacy_policy_version', 40);
            $table->string('source_path', 500)->nullable();
            $table->string('status', 24)->default('new')->index();
            $table->string('priority', 16)->default('normal')->index();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->text('internal_notes')->nullable();
            $table->char('email_hash', 64)->index();
            $table->char('message_hash', 64);
            $table->char('ip_hash', 64)->nullable()->index();
            $table->timestampsTz();

            $table->index(['status', 'created_at']);
            $table->index(['service_category', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('enquiries');
    }
};
