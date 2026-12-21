<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('online_mediation_applications', function (Blueprint $table): void {
            $table->id();
            $table->string('reference', 32)->unique();
            $table->string('applicant_type', 40)->nullable();
            $table->string('applicant_name', 190);
            $table->string('organisation', 190)->nullable();
            $table->string('email', 190)->nullable();
            $table->string('phone', 40)->nullable();
            $table->string('counterparty_name', 190)->nullable();
            $table->string('dispute_category', 80)->nullable();
            $table->string('claim_amount_band', 120)->nullable();
            $table->text('summary')->nullable();
            $table->unsignedTinyInteger('party_count')->default(2);
            $table->string('language', 2)->default('en');
            $table->json('application_data');
            $table->string('status', 32)->default('received');
            $table->timestamps();

            $table->index(['status', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('online_mediation_applications');
    }
};
