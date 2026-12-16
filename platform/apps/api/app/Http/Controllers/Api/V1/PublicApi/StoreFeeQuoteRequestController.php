<?php

namespace App\Http\Controllers\Api\V1\PublicApi;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\PublicApi\StoreFeeQuoteRequest;
use App\Models\FeeQuoteRequest as FeeQuote;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class StoreFeeQuoteRequestController extends Controller
{
    public function __invoke(StoreFeeQuoteRequest $request): JsonResponse
    {
        $record = FeeQuote::create([
            ...$request->validated(),
            'reference' => 'FQR-'.now()->format('Y').'-'.Str::upper(Str::random(8)),
            'status' => 'new',
        ]);

        return response()->json([
            'message' => 'Your fee quote request has been received. Our team will review it.',
            'data' => ['reference' => $record->reference],
        ], 201);
    }
}
