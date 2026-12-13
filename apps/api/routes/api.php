<?php

use App\Http\Controllers\Api\AdminEnquiryController;
use App\Http\Controllers\Api\AdminSessionController;
use App\Http\Controllers\Api\PublicEnquiryController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::post('/public/enquiries', [PublicEnquiryController::class, 'store'])
        ->middleware('throttle:public-enquiries');

    Route::post('/admin/session', [AdminSessionController::class, 'store'])
        ->middleware('throttle:admin-login');

    Route::middleware(['auth:sanctum', 'staff'])->prefix('admin')->group(function (): void {
        Route::delete('/session', [AdminSessionController::class, 'destroy']);

        Route::get('/me', fn () => response()->json([
            'data' => request()->user()->only(['id', 'name', 'email', 'role']),
        ]));

        Route::get('/enquiries', [AdminEnquiryController::class, 'index']);
        Route::get('/enquiries/{enquiry}', [AdminEnquiryController::class, 'show']);
        Route::patch('/enquiries/{enquiry}/status', [AdminEnquiryController::class, 'updateStatus']);
        Route::patch('/enquiries/{enquiry}/assignment', [AdminEnquiryController::class, 'assign']);
    });
});
