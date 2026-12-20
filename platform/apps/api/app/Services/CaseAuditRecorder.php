<?php

namespace App\Services;

use App\Models\AdminAuditLog;
use App\Models\MediationCase;
use Illuminate\Support\Facades\DB;
use Throwable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class CaseAuditRecorder
{
    public function record(
        Request $request,
        Model $subject,
        string $action,
        array $before = [],
        array $after = [],
    ): void {
        $auditEvent = AdminAuditLog::query()->create([
            'user_id' => $request->user()?->id,
            'action' => $action,
            'subject_type' => class_basename($subject),
            'subject_id' => (int) $subject->getKey(),
            'before_payload' => $before ?: null,
            'after_payload' => $after ?: null,
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
            'created_at' => now(),
        ]);

        if ($subject instanceof MediationCase && CaseEventNotifier::supports($action)) {
            $caseId = (int) $subject->getKey();
            $actorUserId = $request->user()?->id;
            $eventAuditId = (int) $auditEvent->id;

            // Notifications are dispatched only after the surrounding case transaction commits.
            DB::afterCommit(static function () use ($caseId, $action, $actorUserId, $eventAuditId): void {
                try {
                    app(CaseEventNotifier::class)->notify($caseId, $action, $actorUserId, $eventAuditId);
                } catch (Throwable $exception) {
                    report($exception);
                }
            });
        }
    }
}
