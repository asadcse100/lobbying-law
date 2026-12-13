<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePublicEnquiryRequest;
use App\Models\AuditEvent;
use App\Models\Enquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PublicEnquiryController extends Controller
{
    public function store(StorePublicEnquiryRequest $request): JsonResponse
    {
        // The honeypot is intentionally absent from validation and from the stored payload.
        if ($request->filled('website')) {
            return response()->json([
                'message' => 'Thank you. Your enquiry has been received.',
            ], 202);
        }

        $data = $request->validated();
        $key = (string) config('app.key');

        $emailHash = hash_hmac('sha256', mb_strtolower($data['email']), $key);
        $messageHash = hash_hmac('sha256', $data['message'], $key);
        $ipHash = $request->ip()
            ? hash_hmac('sha256', $request->ip(), $key)
            : null;

        // Avoid creating a new CRM row when the same form is rapidly resubmitted.
        $duplicate = Enquiry::query()
            ->where('email_hash', $emailHash)
            ->where('message_hash', $messageHash)
            ->where('created_at', '>=', now()->subMinutes(3))
            ->first();

        if ($duplicate) {
            return response()->json([
                'message' => 'Thank you. Your enquiry has been received.',
                'reference' => $duplicate->reference,
            ], 200);
        }

        $enquiry = DB::transaction(function () use ($data, $emailHash, $messageHash, $ipHash): Enquiry {
            $enquiry = Enquiry::query()->create([
                'reference' => $this->newReference(),
                'name' => $data['name'],
                'email' => $data['email'],
                'phone' => $data['phone'] ?? null,
                'organization' => $data['organization'] ?? null,
                'country' => $data['country'] ?? null,
                'service_category' => $data['service_category'],
                'message' => $data['message'],
                'preferred_language' => $data['preferred_language'],
                'privacy_consent_at' => now(),
                'privacy_policy_version' => (string) config('platform.privacy_policy_version'),
                'source_path' => $data['source_path'] ?? null,
                'status' => 'new',
                'priority' => 'normal',
                'email_hash' => $emailHash,
                'message_hash' => $messageHash,
                'ip_hash' => $ipHash,
            ]);

            AuditEvent::query()->create([
                'actor_user_id' => null,
                'action' => 'public_enquiry.created',
                'subject_type' => Enquiry::class,
                'subject_id' => $enquiry->id,
                'metadata' => [
                    'reference' => $enquiry->reference,
                    'service_category' => $enquiry->service_category,
                    'preferred_language' => $enquiry->preferred_language,
                ],
                'ip_hash' => $ipHash,
                'created_at' => now(),
            ]);

            return $enquiry;
        });

        return response()->json([
            'message' => 'Thank you. Your enquiry has been received.',
            'reference' => $enquiry->reference,
        ], 201);
    }

    private function newReference(): string
    {
        do {
            $reference = 'LL-'.now()->format('ymd').'-'.Str::upper(Str::random(6));
        } while (Enquiry::query()->where('reference', $reference)->exists());

        return $reference;
    }
}
