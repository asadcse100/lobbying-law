<?php

namespace App\Services;

use App\Models\AdminAuditLog;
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
        AdminAuditLog::query()->create([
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
    }
}
