<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('professional_applications', function (Blueprint $table): void {
            $table->id();
            $table->string('reference', 32)->unique();
            $table->string('application_type', 32)->index();
            $table->string('name', 160);
            $table->string('organisation', 190)->nullable();
            $table->string('email', 190)->index();
            $table->string('phone', 40)->nullable();
            $table->string('professional_title', 190)->nullable();
            $table->unsignedSmallInteger('years_experience')->nullable();
            $table->string('expertise', 1200)->nullable();
            $table->text('message');
            $table->timestamp('consent_at');
            $table->string('status', 24)->default('received')->index();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
            $table->index(['application_type', 'status', 'created_at'], 'professional_app_type_status_created_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('professional_applications');
    }
};
