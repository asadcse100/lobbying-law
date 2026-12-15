<?php

namespace App\Http\Controllers\Api\V1\PublicApi;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\PublicApi\StoreEnquiryRequest;
use App\Models\Enquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class StoreEnquiryController extends Controller
{
    public function __invoke(StoreEnquiryRequest $request): JsonResponse
    {
        $record = Enquiry::create([
            ...$request->validated(),
            'reference' => 'ENQ-'.now()->format('Y').'-'.Str::upper(Str::random(8)),
            'status' => 'new',
        ]);

        return response()->json([
            'message' => 'Your enquiry has been received.',
            'data' => ['reference' => $record->reference],
        ], 201);
    }
}
