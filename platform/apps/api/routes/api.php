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

    Route::prefix('auth')->group(function (): void {
        Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');
        Route::middleware('auth:sanctum')->group(function (): void {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);
        });
    });

    Route::prefix('admin')
        ->middleware(['auth:sanctum', 'role:super_admin,admin,intake_officer,case_manager,compliance_officer', 'mfa.verified'])
        ->group(function (): void {
            Route::get('/dashboard', AdminDashboardController::class);
            Route::get('/intake/adr-requests', [AdminIntakeController::class, 'adrRequests']);
            Route::get('/intake/enquiries', [AdminIntakeController::class, 'enquiries']);
            Route::get('/intake/fee-quotes', [AdminIntakeController::class, 'feeQuotes']);
            Route::patch('/intake/adr-requests/{id}/status', [AdminIntakeController::class, 'updateAdrStatus']);
        });
});
