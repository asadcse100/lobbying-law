<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('adr_requests', function (Blueprint $table): void {
            $table->id();
            $table->string('reference', 24)->unique();
            $table->string('applicant_type', 32)->index();
            $table->string('organisation', 190)->nullable();
            $table->string('applicant_name', 160);
            $table->string('email', 190)->index();
            $table->string('phone', 40)->nullable();
            $table->string('counterparty_name', 190)->nullable();
            $table->string('dispute_category', 80)->index();
            $table->string('claim_amount_band', 80)->nullable();
            $table->text('summary');
            $table->timestamp('consent_to_contact_at');
            $table->string('status', 24)->default('received')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('adr_requests');
    }
};
