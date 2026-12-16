<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('enquiries', function (Blueprint $table): void {
            $table->string('country', 100)->nullable();
            $table->string('service_category', 64)->default('other')->index();
            $table->string('preferred_language', 2)->default('en');
            $table->boolean('privacy_consent')->default(false);
            $table->string('source_path', 255)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('enquiries', function (Blueprint $table): void {
            $table->dropColumn([
                'country',
                'service_category',
                'preferred_language',
                'privacy_consent',
                'source_path',
            ]);
        });
    }
};
