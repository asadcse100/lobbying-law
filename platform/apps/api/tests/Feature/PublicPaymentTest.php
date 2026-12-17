<?php

namespace Tests\Feature;

use App\Models\FeeInvoice;
use App\Models\PaymentTransaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class PublicPaymentTest extends TestCase
{
    use RefreshDatabase;

    public function test_checkout_uses_the_server_issued_invoice_amount(): void
    {
        config([
            'services.aamarpay.base_url' => 'https://sandbox.aamarpay.com',
            'services.aamarpay.store_id' => 'test-store',
            'services.aamarpay.signature_key' => 'test-signature',
            'services.web_app_url' => 'http://localhost:3000',
        ]);

        Http::fake([
            'https://sandbox.aamarpay.com/jsonpost.php' => Http::response([
                'result' => 'true',
                'payment_url' => 'https://sandbox.aamarpay.com/paynow.php?track=TEST123',
            ], 200),
        ]);

        $invoice = $this->createInvoice('15000.00');

        $response = $this->postJson('/api/v1/public/payments/checkout', [
            'invoice_reference' => $invoice->reference,
            'provider' => 'aamarpay',
            'locale' => 'en',
        ]);

        $response->assertOk()
            ->assertJsonPath('data.redirect_url', 'https://sandbox.aamarpay.com/paynow.php?track=TEST123')
            ->assertJsonPath('data.invoice_reference', $invoice->reference);

        $this->assertDatabaseHas('payment_transactions', [
            'fee_invoice_id' => $invoice->id,
            'provider' => 'aamarpay',
            'amount' => '15000.00',
            'currency' => 'BDT',
            'status' => 'pending',
        ]);

        Http::assertSent(fn ($request) => $request->url() === 'https://sandbox.aamarpay.com/jsonpost.php'
            && (string) $request['amount'] === '15000.00'
            && $request['currency'] === 'BDT');
    }

    public function test_paid_invoice_cannot_start_another_checkout(): void
    {
        $invoice = $this->createInvoice('2500.00');
        $invoice->forceFill(['status' => 'paid'])->save();

        $response = $this->postJson('/api/v1/public/payments/checkout', [
            'invoice_reference' => $invoice->reference,
            'provider' => 'bkash',
            'locale' => 'en',
        ]);

        $response->assertStatus(409);
        $this->assertDatabaseCount('payment_transactions', 0);
    }

    public function test_aamarpay_success_callback_verifies_amount_and_transaction_before_marking_paid(): void
    {
        config([
            'services.aamarpay.base_url' => 'https://sandbox.aamarpay.com',
            'services.aamarpay.store_id' => 'test-store',
            'services.aamarpay.signature_key' => 'test-signature',
            'services.web_app_url' => 'http://localhost:3000',
        ]);

        $invoice = $this->createInvoice('5000.00');
        $transaction = PaymentTransaction::query()->create([
            'fee_invoice_id' => $invoice->id,
            'reference' => 'PAY261217ABCDEF123456',
            'provider' => 'aamarpay',
            'amount' => '5000.00',
            'currency' => 'BDT',
            'status' => 'pending',
        ]);

        Http::fake([
            'https://sandbox.aamarpay.com/api/v1/trxcheck/request.php*' => Http::response([
                'mer_txnid' => $transaction->reference,
                'pg_txnid' => 'AAM-TEST-123',
                'amount' => '5000.00',
                'amount_bdt' => '5000.00',
                'currency' => 'BDT',
                'currency_merchant' => 'BDT',
                'status_code' => '2',
                'pay_status' => 'Successful',
            ], 200),
        ]);

        $response = $this->post('/api/v1/public/payments/aamarpay/success', [
            'mer_txnid' => $transaction->reference,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('fee_invoices', ['id' => $invoice->id, 'status' => 'paid']);
        $this->assertDatabaseHas('payment_transactions', [
            'id' => $transaction->id,
            'status' => 'paid',
            'provider_transaction_id' => 'AAM-TEST-123',
        ]);
    }

    public function test_payment_status_endpoint_returns_server_state_without_customer_details(): void
    {
        $invoice = $this->createInvoice('7200.00');
        $transaction = PaymentTransaction::query()->create([
            'fee_invoice_id' => $invoice->id,
            'reference' => 'PAY261217STATUS123456',
            'provider' => 'bkash',
            'locale' => 'bn',
            'amount' => '7200.00',
            'currency' => 'BDT',
            'status' => 'pending',
        ]);

        $this->getJson('/api/v1/public/payments/'.$transaction->reference)
            ->assertOk()
            ->assertJsonPath('data.payment_status', 'pending')
            ->assertJsonPath('data.invoice_status', 'open')
            ->assertJsonPath('data.amount', '7200.00')
            ->assertJsonMissingPath('data.customer_email');
    }

    private function createInvoice(string $amount): FeeInvoice
    {
        return FeeInvoice::query()->create([
            'reference' => 'FEE-2026-'.strtoupper(substr(bin2hex(random_bytes(5)), 0, 8)),
            'customer_name' => 'Example Customer',
            'customer_email' => 'customer@example.test',
            'customer_phone' => '+8801700000000',
            'description' => 'Professional service fee',
            'amount' => $amount,
            'currency' => 'BDT',
            'status' => 'open',
            'expires_at' => now()->addDays(14),
        ]);
    }
}
