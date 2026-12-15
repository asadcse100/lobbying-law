<?php

use App\Http\Controllers\Api\V1\PublicApi\StoreAdrRequestController;
use App\Http\Controllers\Api\V1\PublicApi\StoreEnquiryController;
use App\Http\Controllers\Api\V1\PublicApi\StoreFeeQuoteRequestController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::prefix('public')->middleware('throttle:10,1')->group(function (): void {
        Route::post('/enquiries', StoreEnquiryController::class);
        Route::post('/fee-quote-requests', StoreFeeQuoteRequestController::class);
        Route::post('/adr-requests', StoreAdrRequestController::class);
    });
});
