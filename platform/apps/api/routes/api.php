<?php

use App\Http\Controllers\Api\V1\Admin\AdminDashboardController;
use App\Http\Controllers\Api\V1\Admin\AdminIntakeController;
use App\Http\Controllers\Api\V1\AuthController;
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

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('/auth/me', [AuthController::class, 'me']);
    });

    Route::prefix('admin')
        ->middleware(['auth:sanctum', 'role:super_admin,admin,intake_officer,case_manager,compliance_officer', 'mfa.verified'])
        ->group(function (): void {
            Route::get('/dashboard', AdminDashboardController::class);

            Route::prefix('intake')->group(function (): void {
                Route::get('/adr-requests', [AdminIntakeController::class, 'adrRequests']);
                Route::patch('/adr-requests/{id}/status', [AdminIntakeController::class, 'updateAdrStatus']);

                Route::get('/enquiries', [AdminIntakeController::class, 'enquiries']);
                Route::patch('/enquiries/{id}/status', [AdminIntakeController::class, 'updateEnquiryStatus']);

                Route::get('/fee-quotes', [AdminIntakeController::class, 'feeQuotes']);
                Route::patch('/fee-quotes/{id}/status', [AdminIntakeController::class, 'updateFeeQuoteStatus']);
            });
        });
});
