<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use App\Models\ProfessionalApplication;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AdminProfessionalApplicationController extends Controller
{
    private const STATUSES = ['received', 'screening', 'shortlisted', 'approved', 'declined', 'withdrawn'];

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'type' => ['nullable', Rule::in(['partner', 'mediator', 'advisor', 'ma_capital_advisor'])],
            'status' => ['nullable', Rule::in(self::STATUSES)],
            'search' => ['nullable', 'string', 'max:120'],
        ]);

        $query = ProfessionalApplication::query()
            ->when($filters['type'] ?? null, fn ($q, $type) => $q->where('application_type', $type))
            ->when($filters['status'] ?? null, fn ($q, $status) => $q->where('status', $status))
            ->when($filters['search'] ?? null, function ($q, $search): void {
                $q->where(function ($where) use ($search): void {
                    $where->where('reference', 'like', '%'.$search.'%')
                        ->orWhere('name', 'like', '%'.$search.'%')
                        ->orWhere('email', 'like', '%'.$search.'%')
                        ->orWhere('organisation', 'like', '%'.$search.'%');
                });
            });

        return response()->json(['data' => $query->latest()->paginate(25)->withQueryString()]);
    }

    public function updateStatus(Request $request, ProfessionalApplication $application): JsonResponse
    {
        $data = $request->validate(['status' => ['required', Rule::in(self::STATUSES)]]);
        $before = $application->status;

        DB::transaction(function () use ($request, $application, $data, $before): void {
            $application->forceFill([
                'status' => $data['status'],
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
            ])->save();

            AdminAuditLog::query()->create([
                'user_id' => $request->user()->id,
                'action' => 'professional_application.status_updated',
                'subject_type' => 'ProfessionalApplication',
                'subject_id' => $application->id,
                'before_payload' => ['status' => $before],
                'after_payload' => ['status' => $application->status, 'reference' => $application->reference],
                'ip_address' => $request->ip(),
                'user_agent' => substr((string) $request->userAgent(), 0, 500),
                'created_at' => now(),
            ]);
        });

        return response()->json(['message' => 'Application status updated.', 'data' => $application->fresh()]);
    }
}
