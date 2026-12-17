<?php

namespace App\Http\Controllers\Api\V1\PublicApi;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\PublicApi\StoreProfessionalApplication;
use App\Models\ProfessionalApplication;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class StoreProfessionalApplicationController extends Controller
{
    public function __invoke(StoreProfessionalApplication $request): JsonResponse
    {
        $data = $request->safe()->except(['consent_to_contact', 'website']);

        // Silently accept honeypot submissions without storing spam.
        if ($request->filled('website')) {
            return response()->json([
                'message' => 'Your application has been received.',
                'data' => ['reference' => 'APP-'.now()->format('Y').'-'.Str::upper(Str::random(8))],
            ], 201);
        }

        $prefix = match ($data['application_type']) {
            'partner' => 'PAR',
            'mediator' => 'MED',
            'advisor' => 'ADV',
            'ma_capital_advisor' => 'MAC',
        };

        $application = ProfessionalApplication::query()->create([
            ...$data,
            'reference' => $prefix.'-'.now()->format('Y').'-'.Str::upper(Str::random(8)),
            'consent_at' => now(),
            'status' => 'received',
        ]);

        return response()->json([
            'message' => 'Your application has been received for review.',
            'data' => ['reference' => $application->reference],
        ], 201);
    }
}
