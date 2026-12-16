<?php

use App\Http\Controllers\Api\V1\Admin\AdminCaseController;
use App\Http\Controllers\Api\V1\Admin\AdminDashboardController;
use App\Http\Controllers\Api\V1\Admin\AdminIntakeController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\Portal\PortalCaseController;
use App\Http\Controllers\Api\V1\Portal\PortalInvitationController;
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

    Route::prefix('portal/invitations')->middleware('throttle:5,1')->group(function (): void {
        Route::post('/preview', [PortalInvitationController::class, 'preview']);
        Route::post('/accept', [PortalInvitationController::class, 'accept']);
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

            Route::middleware('role:super_admin,admin,case_manager')->group(function (): void {
            Route::get('/organizations', [AdminCaseController::class, 'organizations']);
            Route::post('/organizations', [AdminCaseController::class, 'createOrganization']);
            Route::get('/cases', [AdminCaseController::class, 'index']);
            Route::post('/cases', [AdminCaseController::class, 'store']);
            Route::get('/cases/{case}', [AdminCaseController::class, 'show']);
            Route::get('/cases/{case}/audit', [AdminCaseController::class, 'auditTrail']);
            Route::post('/cases/{case}/documents', [AdminCaseController::class, 'uploadDocument']);
            Route::get('/cases/{case}/documents/{document}/download', [AdminCaseController::class, 'downloadDocument']);
            Route::post('/cases/{case}/invitations', [AdminCaseController::class, 'invite']);
            Route::delete('/cases/{case}/members/{member}', [AdminCaseController::class, 'revokeMember']);
            Route::post('/cases/{case}/institution-consent', [AdminCaseController::class, 'recordInstitutionConsent']);
            Route::post('/cases/{case}/register', [AdminCaseController::class, 'registerCase']);
            Route::post('/cases/{case}/commence', [AdminCaseController::class, 'commenceMediation']);
            Route::post('/cases/{case}/outcome', [AdminCaseController::class, 'closeCase']);
            Route::post('/cases/{case}/mediator-appointments', [AdminCaseController::class, 'appointMediator']);
            Route::post('/cases/{case}/hearings', [AdminCaseController::class, 'createHearing']);
            Route::patch('/cases/{case}/hearings/{hearing}/status', [AdminCaseController::class, 'updateHearingStatus']);
            });

        });

    Route::prefix('portal')
        ->middleware([
            'auth:sanctum',
            'role:super_admin,admin,case_manager,bank_representative,finance_company_representative,borrower,authorised_representative,mediator',
            'mfa.verified',
        ])
        ->group(function (): void {
            Route::get('/cases', [PortalCaseController::class, 'index']);
            Route::get('/cases/{case}', [PortalCaseController::class, 'show']);
            Route::post('/cases/{case}/consent', [PortalCaseController::class, 'submitConsent']);
            Route::post('/cases/{case}/conflict-declaration', [PortalCaseController::class, 'submitConflictDeclaration']);
            Route::post('/cases/{case}/appointment/accept', [PortalCaseController::class, 'acceptAppointment']);
            Route::post('/cases/{case}/appointment/decline', [PortalCaseController::class, 'declineAppointment']);
            Route::post('/cases/{case}/documents', [PortalCaseController::class, 'uploadDocument']);
            Route::get('/cases/{case}/documents/{document}/download', [PortalCaseController::class, 'downloadDocument']);
        });
});
