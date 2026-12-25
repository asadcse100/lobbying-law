<?php

use App\\Models\\User;
use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\DB;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('admin_audit_logs', function (Blueprint $table): void {
            $table->string('subject_type')->nullable()->change();
            $table->unsignedBigInteger('subject_id')->nullable()->change();
        });
    }

    public function down(): void
    {
        // Older schema required a subject for every audit log. Preserve audit
        // history on rollback by associating otherwise unattached events with
        // the user who performed the action.
        DB::table('admin_audit_logs')
            ->where(function ($query): void {
                $query->whereNull('subject_type')
                    ->orWhereNull('subject_id');
            })
            ->update([
                'subject_type' => User::class,
                'subject_id' => DB::raw('user_id'),
            ]);

        Schema::table('admin_audit_logs', function (Blueprint $table): void {
            $table->string('subject_type')->nullable(false)->change();
            $table->unsignedBigInteger('subject_id')->nullable(false)->change();
        });
    }
};
