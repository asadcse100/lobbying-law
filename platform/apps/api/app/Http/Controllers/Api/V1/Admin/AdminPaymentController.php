<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use App\Models\FeeInvoice;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminPaymentController extends Controller
{
    public function index(): JsonResponse
    {
        $invoices = FeeInvoice::query()
            ->with(['transactions:id,fee_invoice_id,reference,provider,provider_transaction_id,status,created_at'])
            ->with('creator:id,name')
            ->latest()
            ->paginate(25);

        return response()->json(['data' => $invoices]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'customer_name' => ['required', 'string', 'min:2', 'max:160'],
            'customer_email' => ['required', 'email:rfc', 'max:190'],
            'customer_phone' => ['required', 'string', 'min:7', 'max:40'],
            'description' => ['required', 'string', 'min:3', 'max:500'],
            'amount' => ['required', 'numeric', 'gt:0', 'max:999999999'],
            'expires_in_days' => ['nullable', 'integer', 'min:1', 'max:90'],
        ]);

        $invoice = FeeInvoice::query()->create([
            'reference' => 'FEE-'.now()->format('Y').'-'.Str::upper(Str::random(8)),
            'customer_name' => trim($data['customer_name']),
            'customer_email' => strtolower(trim($data['customer_email'])),
            'customer_phone' => trim($data['customer_phone']),
            'description' => trim($data['description']),
            'amount' => $data['amount'],
            'currency' => 'BDT',
            'status' => 'open',
            'expires_at' => now()->addDays($data['expires_in_days'] ?? 14),
            'created_by' => $request->user()->id,
        ]);

        AdminAuditLog::query()->create([
            'user_id' => $request->user()->id,
            'action' => 'fee_invoice.created',
            'subject_type' => 'FeeInvoice',
            'subject_id' => $invoice->id,
            'after_payload' => [
                'reference' => $invoice->reference,
                'amount' => $invoice->amount,
                'currency' => $invoice->currency,
                'customer_email' => $invoice->customer_email,
            ],
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
            'created_at' => now(),
        ]);

        return response()->json(['data' => $invoice], 201);
    }
}
