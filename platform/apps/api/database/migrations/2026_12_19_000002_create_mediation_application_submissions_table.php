<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mediation_application_submissions', function (Blueprint $table): void {
            $table->id();
            $table->string('reference', 32)->unique();
            $table->string('application_type', 24)->index();
            $table->string('original_filename', 190);
            $table->string('storage_path', 500)->unique();
            $table->string('mime_type', 120)->default('application/pdf');
            $table->unsignedBigInteger('size_bytes');
            $table->char('sha256', 64);
            $table->string('scan_status', 16)->default('clean')->index();
            $table->timestamp('scanned_at')->nullable();
            $table->string('status', 24)->default('received')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mediation_application_submissions');
    }
};
