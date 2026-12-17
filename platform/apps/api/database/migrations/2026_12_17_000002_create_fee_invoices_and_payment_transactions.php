<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('fee_invoices', function (Blueprint $table): void {
            $table->id();
            $table->string('reference', 32)->unique();
            $table->string('customer_name', 160);
            $table->string('customer_email', 190);
            $table->string('customer_phone', 40);
            $table->string('description', 500);
            $table->decimal('amount', 12, 2);
            $table->char('currency', 3)->default('BDT');
            $table->string('status', 20)->default('open')->index();
            $table->timestamp('expires_at')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->index(['customer_email', 'status']);
        });

        Schema::create('payment_transactions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('fee_invoice_id')->constrained('fee_invoices')->cascadeOnDelete();
            $table->string('reference', 32)->unique();
            $table->string('provider', 24)->index();
            $table->string('provider_transaction_id', 120)->nullable()->index();
            $table->string('gateway_payment_id', 120)->nullable()->index();
            $table->decimal('amount', 12, 2);
            $table->char('currency', 3)->default('BDT');
            $table->string('status', 20)->default('pending')->index();
            $table->json('gateway_response')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
            $table->index(['fee_invoice_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_transactions');
        Schema::dropIfExists('fee_invoices');
    }
};
