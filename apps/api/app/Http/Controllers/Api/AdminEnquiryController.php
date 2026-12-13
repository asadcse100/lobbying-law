<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditEvent;
use App\Models\Enquiry;
use App\Models\EnquiryStatusHistory;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AdminEnquiryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        abort_unless(in_array($request->user()->role, User::CRM_VIEW_ROLES, true), 403, 'You do not have permission to view CRM enquiries.');

        $query = Enquiry::query()->with('assignee:id,name,email');

        if ($request->filled('status') && array_key_exists($request->string('status')->toString(), Enquiry::STATUSES)) {
            $query->where('status', $request->string('status')->toString());
        }

        if ($request->filled('service_category')) {
            $query->where('service_category', $request->string('service_category')->toString());
        }

        if ($request->filled('search')) {
            $term = '%'.str_replace(['%', '_'], ['\\%', '\\_'], $request->string('search')->toString()).'%';

            $query->where(function ($builder) use ($term): void {
                $builder
                    ->where('reference', 'like', $term)
                    ->orWhere('name', 'like', $term)
                    ->orWhere('organization', 'like', $term);
            });
        }

        $enquiries = $query
            ->orderByDesc('created_at')
            ->paginate(min(100, max(10, (int) $request->input('per_page', 25))));

        return response()->json($enquiries);
    }

    public function show(Request $request, Enquiry $enquiry): JsonResponse
    {
        abort_unless(in_array($request->user()->role, User::CRM_VIEW_ROLES, true), 403, 'You do not have permission to view CRM enquiries.');

        $enquiry->load([
            'assignee:id,name,email',
            'statusHistory.actor:id,name,email',
        ]);

        $this->audit($request, 'crm.enquiry.viewed', $enquiry);

        return response()->json(['data' => $enquiry]);
    }

    public function updateStatus(Request $request, Enquiry $enquiry): JsonResponse
    {
        abort_unless(
            in_array($request->user()->role, User::ENQUIRY_MANAGEMENT_ROLES, true),
            403,
            'You do not have permission to change enquiry status.',
        );

        $data = $request->validate([
            'status' => ['required', Rule::in(array_keys(Enquiry::STATUSES))],
            'reason' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($request, $enquiry, $data): void {
            $from = $enquiry->status;
            $enquiry->forceFill(['status' => $data['status']])->save();

            EnquiryStatusHistory::query()->create([
                'enquiry_id' => $enquiry->id,
                'from_status' => $from,
                'to_status' => $data['status'],
                'changed_by' => $request->user()->id,
                'reason' => $data['reason'] ?? null,
                'created_at' => now(),
            ]);

            $this->audit($request, 'crm.enquiry.status_changed', $enquiry, [
                'from' => $from,
                'to' => $data['status'],
                'reason' => $data['reason'] ?? null,
            ]);
        });

        return response()->json([
            'message' => 'Enquiry status updated.',
            'data' => $enquiry->fresh(['assignee:id,name,email']),
        ]);
    }

    public function assign(Request $request, Enquiry $enquiry): JsonResponse
    {
        abort_unless(
            in_array($request->user()->role, User::ENQUIRY_MANAGEMENT_ROLES, true),
            403,
            'You do not have permission to assign enquiries.',
        );

        $data = $request->validate([
            'assigned_to' => ['nullable', 'integer', Rule::exists('users', 'id')->where('is_staff', true)->where('is_active', true)],
        ]);

        $enquiry->forceFill(['assigned_to' => $data['assigned_to'] ?? null])->save();

        $this->audit($request, 'crm.enquiry.assigned', $enquiry, [
            'assigned_to' => $data['assigned_to'] ?? null,
        ]);

        return response()->json([
            'message' => 'Enquiry assignment updated.',
            'data' => $enquiry->fresh(['assignee:id,name,email']),
        ]);
    }

    private function audit(Request $request, string $action, Enquiry $enquiry, array $metadata = []): void
    {
        $ipHash = $request->ip()
            ? hash_hmac('sha256', $request->ip(), (string) config('app.key'))
            : null;

        AuditEvent::query()->create([
            'actor_user_id' => $request->user()?->id,
            'action' => $action,
            'subject_type' => Enquiry::class,
            'subject_id' => $enquiry->id,
            'metadata' => ['reference' => $enquiry->reference] + $metadata,
            'ip_hash' => $ipHash,
            'created_at' => now(),
        ]);
    }
}
