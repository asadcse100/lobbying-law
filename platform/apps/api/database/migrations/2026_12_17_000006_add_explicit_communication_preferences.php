<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('phone', 40)->nullable()->after('email');
            $table->boolean('email_updates_consent')->default(false);
            $table->boolean('sms_updates_consent')->default(false);
        });

        Schema::table('enquiries', function (Blueprint $table): void {
            $table->boolean('email_updates_consent')->default(false)->index();
            $table->boolean('sms_updates_consent')->default(false)->index();
        });

        Schema::table('adr_requests', function (Blueprint $table): void {
            $table->boolean('email_updates_consent')->default(false)->index();
            $table->boolean('sms_updates_consent')->default(false)->index();
        });

        Schema::table('professional_applications', function (Blueprint $table): void {
            $table->boolean('email_updates_consent')->default(false)->index();
            $table->boolean('sms_updates_consent')->default(false)->index();
        });
    }

    public function down(): void
    {
        Schema::table('professional_applications', function (Blueprint $table): void {
            $table->dropColumn(['email_updates_consent', 'sms_updates_consent']);
        });

        Schema::table('adr_requests', function (Blueprint $table): void {
            $table->dropColumn(['email_updates_consent', 'sms_updates_consent']);
        });

        Schema::table('enquiries', function (Blueprint $table): void {
            $table->dropColumn(['email_updates_consent', 'sms_updates_consent']);
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn(['phone', 'email_updates_consent', 'sms_updates_consent']);
        });
    }
};
