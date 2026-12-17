<?php

namespace App\Http\Controllers\Api\V1\PublicApi;

use App\Http\Controllers\Controller;
use App\Models\FeeInvoice;
use App\Models\PaymentTransaction;
use App\Services\PaymentGatewayService;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class PublicPaymentController extends Controller
{
    public function providers(PaymentGatewayService $gateway): JsonResponse
    {
        return response()->json(['data' => ['providers' => $gateway->enabledProviders()]]);
    }

    public function checkout(Request $request, PaymentGatewayService $gateway): JsonResponse
    {
        $data = $request->validate([
            'invoice_reference' => ['required', 'string', 'max:32'],
            'provider' => ['required', Rule::in(['aamarpay', 'sslcommerz', 'bkash'])],
            'locale' => ['required', Rule::in(['en', 'bn'])],
        ]);

        $transaction = DB::transaction(function () use ($data, $gateway): PaymentTransaction {
            $invoice = FeeInvoice::query()
                ->where('reference', $data['invoice_reference'])
                ->lockForUpdate()
                ->firstOrFail();

            abort_unless($invoice->status === 'open', 409, 'This invoice is not open for payment.');
            abort_if($invoice->expires_at && $invoice->expires_at->isPast(), 410, 'This invoice has expired.');

            $enabledProviders = collect($gateway->enabledProviders())->pluck('provider')->all();
            abort_unless(in_array($data['provider'], $enabledProviders, true), 422, 'This payment gateway is not currently available.');

            return PaymentTransaction::query()->create([
                'fee_invoice_id' => $invoice->id,
                'reference' => 'PAY'.now()->format('ymd').Str::upper(Str::random(12)),
                'provider' => $data['provider'],
                'locale' => $data['locale'],
                'amount' => $invoice->amount,
                'currency' => $invoice->currency,
                'status' => 'pending',
            ]);
        });

        $invoice = $transaction->invoice;

        try {
            $result = $gateway->initiate($transaction, $invoice);
            $transaction->forceFill([
                'gateway_payment_id' => $result['gateway_payment_id'] ?? null,
                'gateway_response' => $result['response'] ?? null,
            ])->save();

            return response()->json([
                'data' => [
                    'redirect_url' => $result['redirect_url'],
                    'payment_reference' => $transaction->reference,
                    'invoice_reference' => $invoice->reference,
                ],
            ]);
        } catch (\Throwable $exception) {
            $transaction->forceFill([
                'status' => 'failed',
                'gateway_response' => ['error' => 'Gateway initiation failed'],
            ])->save();
            report($exception);

            throw new HttpResponseException(response()->json([
                'message' => 'The selected payment gateway is temporarily unavailable. Please contact the office or try another gateway.',
            ], 503));
        }
    }

    public function status(string $reference): JsonResponse
    {
        $transaction = PaymentTransaction::query()
            ->with('invoice:id,reference,status')
            ->where('reference', $reference)
            ->firstOrFail();

        return response()->json([
            'data' => [
                'payment_reference' => $transaction->reference,
                'invoice_reference' => $transaction->invoice->reference,
                'payment_status' => $transaction->status,
                'invoice_status' => $transaction->invoice->status,
                'provider' => $transaction->provider,
                'amount' => $transaction->amount,
                'currency' => $transaction->currency,
                'verified_at' => $transaction->verified_at?->toIso8601String(),
            ],
        ]);
    }

    public function aamarpaySuccess(Request $request, PaymentGatewayService $gateway): RedirectResponse
    {
        $reference = (string) $request->input('mer_txnid', '');
        $transaction = PaymentTransaction::query()->with('invoice')->where('reference', $reference)->firstOrFail();
        $verification = $gateway->verifyAamarPay($transaction);
        $this->applyVerification($transaction, $verification);

        return $this->resultRedirect($transaction, $verification['status']);
    }

    public function aamarpayFail(Request $request): RedirectResponse
    {
        $transaction = PaymentTransaction::query()->with('invoice')->where('reference', (string) $request->input('mer_txnid', ''))->firstOrFail();
        $this->markFailed($transaction, 'aamarpay');
        return $this->resultRedirect($transaction, 'failed');
    }

    public function aamarpayCancel(Request $request): RedirectResponse
    {
        $transaction = PaymentTransaction::query()->with('invoice')->where('reference', (string) $request->input('mer_txnid', ''))->firstOrFail();
        $this->markFailed($transaction, 'aamarpay');
        return $this->resultRedirect($transaction, 'cancelled');
    }

    public function sslSuccess(Request $request, PaymentGatewayService $gateway): RedirectResponse
    {
        $transaction = PaymentTransaction::query()->with('invoice')->where('reference', (string) $request->input('tran_id', ''))->firstOrFail();
        $validationId = (string) $request->input('val_id', '');
        abort_if($validationId === '', 422, 'Missing SSLCOMMERZ validation identifier.');

        $verification = $gateway->verifySslCommerz($transaction, $validationId);
        $this->applyVerification($transaction, $verification);
        return $this->resultRedirect($transaction, $verification['status']);
    }

    public function sslIpn(Request $request, PaymentGatewayService $gateway): JsonResponse
    {
        $transaction = PaymentTransaction::query()->with('invoice')->where('reference', (string) $request->input('tran_id', ''))->firstOrFail();
        $validationId = (string) $request->input('val_id', '');
        abort_if($validationId === '', 422, 'Missing SSLCOMMERZ validation identifier.');

        $verification = $gateway->verifySslCommerz($transaction, $validationId);
        $this->applyVerification($transaction, $verification);

        return response()->json(['message' => 'Payment notification processed.']);
    }

    public function sslFail(Request $request): RedirectResponse
    {
        $transaction = PaymentTransaction::query()->with('invoice')->where('reference', (string) $request->input('tran_id', ''))->firstOrFail();
        $this->markFailed($transaction, 'sslcommerz');
        return $this->resultRedirect($transaction, 'failed');
    }

    public function sslCancel(Request $request): RedirectResponse
    {
        $transaction = PaymentTransaction::query()->with('invoice')->where('reference', (string) $request->input('tran_id', ''))->firstOrFail();
        $this->markFailed($transaction, 'sslcommerz');
        return $this->resultRedirect($transaction, 'cancelled');
    }

    public function bkashCallback(Request $request, PaymentGatewayService $gateway): RedirectResponse
    {
        $paymentId = (string) ($request->input('paymentID') ?? $request->query('paymentID') ?? '');
        $callbackStatus = strtolower((string) ($request->input('status') ?? $request->query('status') ?? ''));

        $transaction = PaymentTransaction::query()->with('invoice')->where('gateway_payment_id', $paymentId)->firstOrFail();
        if ($callbackStatus !== 'success') {
            $this->markFailed($transaction, 'bkash');
            return $this->resultRedirect($transaction, 'failed');
        }

        $verification = $gateway->executeBkash($transaction, $paymentId);
        $this->applyVerification($transaction, $verification);
        return $this->resultRedirect($transaction, $verification['status']);
    }

    private function applyVerification(PaymentTransaction $transaction, array $verification): void
    {
        DB::transaction(function () use ($transaction, $verification): void {
            $payment = PaymentTransaction::query()->lockForUpdate()->findOrFail($transaction->id);
            $invoice = FeeInvoice::query()->lockForUpdate()->findOrFail($payment->fee_invoice_id);
            $nextStatus = $verification['status'];

            if ($nextStatus === 'paid') {
                if ($invoice->status === 'paid' && $payment->status !== 'paid') {
                    $nextStatus = 'review';
                } else {
                    $invoice->forceFill(['status' => 'paid', 'paid_at' => now()])->save();
                }
            }

            $payment->forceFill([
                'status' => $nextStatus,
                'provider_transaction_id' => $verification['provider_transaction_id'] ?? $payment->provider_transaction_id,
                'gateway_response' => $verification['response'] ?? $payment->gateway_response,
                'verified_at' => now(),
            ])->save();
        });
    }

    private function markFailed(PaymentTransaction $transaction, string $provider): void
    {
        if ($transaction->provider !== $provider) {
            abort(404);
        }

        if ($transaction->status === 'pending') {
            $transaction->forceFill(['status' => 'failed', 'verified_at' => now()])->save();
        }
    }

    private function resultRedirect(PaymentTransaction $transaction, string $status): RedirectResponse
    {
        $base = rtrim((string) config('services.web_app_url'), '/');
        $query = http_build_query([
            'status' => $status,
            'invoice' => $transaction->invoice->reference,
            'payment' => $transaction->reference,
        ]);

        $locale = in_array($transaction->locale, ['en', 'bn'], true) ? $transaction->locale : 'en';
        return redirect()->away($base.'/'.$locale.'/payment-result?'.$query);
    }
}
