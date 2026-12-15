<?php

namespace App\Http\Controllers\Api\V1\PublicApi;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\PublicApi\StoreAdrRequest;
use App\Models\AdrRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class StoreAdrRequestController extends Controller
{
    public function __invoke(StoreAdrRequest $request): JsonResponse
    {
        $data = $request->safe()->except('consent_to_contact');
        $record = AdrRequest::create([
            ...$data,
            'reference' => 'ADR-'.now()->format('Y').'-'.Str::upper(Str::random(8)),
            'consent_to_contact_at' => now(),
            'status' => 'received',
        ]);

        return response()->json([
            'message' => 'Your ADR request has been received for initial review. This is not commencement of mediation.',
            'data' => ['reference' => $record->reference],
        ], 201);
    }
}
