<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('case_outcomes', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('mediation_case_id')->unique()->constrained()->cascadeOnDelete();
            $table->foreignId('recorded_by')->constrained('users')->restrictOnDelete();
            $table->string('outcome_type', 32)->index();
            $table->text('outcome_summary');
            $table->string('agreement_reference', 120)->nullable();
            $table->timestamp('closed_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('case_outcomes');
    }
};
