<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('mediation_cases', function (Blueprint $table): void {
            $table->timestamp('mediation_started_at')->nullable()->after('registered_at');
        });
    }

    public function down(): void
    {
        Schema::table('mediation_cases', function (Blueprint $table): void {
            $table->dropColumn('mediation_started_at');
        });
    }
};
