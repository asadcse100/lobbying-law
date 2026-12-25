<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('mediation_application_documents', function (Blueprint $table): void {
            $table->string('word_original_filename', 190)->nullable()->after('size_bytes');
            $table->string('word_storage_path', 500)->nullable()->after('word_original_filename');
            $table->string('word_mime_type', 120)->nullable()->after('word_storage_path');
            $table->unsignedBigInteger('word_size_bytes')->nullable()->after('word_mime_type');
        });
    }
    public function down(): void
    {
        Schema::table('mediation_application_documents', function (Blueprint $table): void {
            $table->dropColumn(['word_original_filename', 'word_storage_path', 'word_mime_type', 'word_size_bytes']);
        });
    }
};
