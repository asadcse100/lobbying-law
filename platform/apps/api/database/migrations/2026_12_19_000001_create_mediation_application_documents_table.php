<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mediation_application_documents', function (Blueprint $table): void {
            $table->id();
            $table->string('slot', 40)->unique();
            $table->string('title', 190);
            $table->string('title_bn', 190);
            $table->text('description')->nullable();
            $table->text('description_bn')->nullable();
            $table->string('original_filename', 190);
            $table->string('storage_path', 500)->unique();
            $table->string('mime_type', 120)->default('application/pdf');
            $table->unsignedBigInteger('size_bytes');
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mediation_application_documents');
    }
};
