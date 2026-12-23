<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('mediation_cases', function (Blueprint $table): void {
            $table->foreignId('online_mediation_application_id')
                ->nullable()
                ->unique()
                ->after('adr_request_id')
                ->constrained('online_mediation_applications')
                ->nullOnDelete();
        });

        Schema::table('mediation_cases', function (Blueprint $table): void {
            $table->string('claim_amount_band', 120)->nullable()->change();
        });

        Schema::table('case_parties', function (Blueprint $table): void {
            $table->string('email', 190)->nullable()->change();
        });
    }

    public function down(): void
    {
        DB::table('case_parties')->whereNull('email')->update(['email' => '']);

        Schema::table('case_parties', function (Blueprint $table): void {
            $table->string('email', 190)->nullable(false)->change();
        });

        Schema::table('mediation_cases', function (Blueprint $table): void {
            $table->string('claim_amount_band', 80)->nullable()->change();
        });

        Schema::table('mediation_cases', function (Blueprint $table): void {
            $table->dropForeign(['online_mediation_application_id']);
            $table->dropUnique(['online_mediation_application_id']);
            $table->dropColumn('online_mediation_application_id');
        });
    }
};
