<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdrRequest;
use App\Models\AdminAuditLog;
use App\Models\Enquiry;
use App\Models\FeeQuoteRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminIntakeController extends Controller
{
    public function adrRequests(Request $request): JsonResponse
    {
        $query = AdrRequest::query()->select([
            'id', 'reference', 'applicant_type', 'organisation', 'applicant_name',
            'email', 'phone', 'counterparty_name', 'dispute_category',
            'claim_amount_band', 'summary', 'status', 'created_at',
        ]);

        if ($request->filled('status')) {
            $query->where('status', $request->string('status')->toString());
        }

        if ($request->filled('search')) {
            $term = '%'.$request->string('search')->trim().'%';
            $query->where(function ($builder) use ($term): void {
                $builder->where('reference', 'like', $term)
                    ->orWhere('organisation', 'like', $term)
                    ->orWhere('applicant_name', 'like', $term);
            });
        }

        return response()->json(['data' => $query->latest()->paginate(25)]);
    }

    public function enquiries(): JsonResponse
    {
        return response()->json([
            'data' => Enquiry::query()->latest()->paginate(25),
        ]);
    }

    public function feeQuotes(): JsonResponse
    {
        return response()->json([
            'data' => FeeQuoteRequest::query()->latest()->paginate(25),
        ]);
    }

    public function updateAdrStatus(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => [
                'required',
                'string',
                Rule::in(['screening', 'awaiting_documents', 'awaiting_mutual_consent', 'declined', 'withdrawn']),
            ],
        ]);

        $record = AdrRequest::query()->findOrFail($id);
        $before = ['status' => $record->status];
        $record->update(['status' => $validated['status']]);

        AdminAuditLog::create([
            'user_id' => $request->user()->id,
            'action' => 'adr_request.status_updated',
            'subject_type' => AdrRequest::class,
            'subject_id' => $record->id,
            'before_payload' => $before,
            'after_payload' => ['status' => $record->status],
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
            'created_at' => now(),
        ]);

        return response()->json([
            'message' => 'ADR request status updated.',
            'data' => ['reference' => $record->reference, 'status' => $record->status],
        ]);
    }
}
