<?php

namespace App\Filament\Resources\EnquiryResource\Pages;

use App\Filament\Resources\EnquiryResource;
use App\Models\AuditEvent;
use App\Models\EnquiryStatusHistory;
use Filament\Resources\Pages\EditRecord;

class EditEnquiry extends EditRecord
{
    protected static string $resource = EnquiryResource::class;

    protected ?string $previousStatus = null;

    protected function beforeSave(): void
    {
        $this->previousStatus = $this->record->status;
    }

    protected function afterSave(): void
    {
        $actor = auth()->user();
        $changes = array_keys($this->record->getChanges());

        if ($this->previousStatus !== $this->record->status) {
            EnquiryStatusHistory::query()->create([
                'enquiry_id' => $this->record->id,
                'from_status' => $this->previousStatus,
                'to_status' => $this->record->status,
                'changed_by' => $actor?->id,
                'reason' => 'Updated through the CRM administration panel.',
                'created_at' => now(),
            ]);
        }

        if ($changes !== []) {
            AuditEvent::query()->create([
                'actor_user_id' => $actor?->id,
                'action' => 'crm.enquiry.updated_in_admin',
                'subject_type' => $this->record::class,
                'subject_id' => $this->record->id,
                'metadata' => [
                    'reference' => $this->record->reference,
                    'changed_fields' => $changes,
                ],
                'ip_hash' => request()->ip()
                    ? hash_hmac('sha256', request()->ip(), (string) config('app.key'))
                    : null,
                'created_at' => now(),
            ]);
        }
    }
}
