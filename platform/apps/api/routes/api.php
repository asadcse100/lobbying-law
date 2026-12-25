<?php

use App\Http\Controllers\Api\V1\Admin\AdminCaseController;
use App\Http\Controllers\Api\V1\Admin\AdminFileManagerController;
use App\Http\Controllers\Api\V1\Admin\AdminDashboardController;
use App\Http\Controllers\Api\V1\Admin\AdminIntakeController;
use App\Http\Controllers\Api\V1\Admin\AdminUserController;
use App\Http\Controllers\Api\V1\Admin\AdminSettingsController;
use App\Http\Controllers\Api\V1\Admin\AdminMediationApplicationDocumentController;
use App\Http\Controllers\Api\V1\PublicApi\PublicMediationApplicationDocumentController;
use App\Http\Controllers\Api\V1\PublicApi\PublicMediationAssistantController;
use App\Http\Controllers\Api\V1\Admin\AdminContentController;
use App\Http\Controllers\Api\V1\Admin\AdminPartnerController;
use App\Http\Controllers\Api\V1\Admin\AdminProfessionalApplicationController;
use App\Http\Controllers\Api\V1\Admin\AdminPaymentController;
use App\Http\Controllers\Api\V1\Admin\AdminCommunicationController;
use App\Http\Controllers\Api\V1\Admin\AdminAiManagementController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\Portal\PortalCaseController;
use App\Http\Controllers\Api\V1\Portal\PortalInvitationController;
use App\Http\Controllers\Api\V1\Portal\PartnerPortalController;
use App\Http\Controllers\Api\V1\Portal\ClientDocumentController;
use App\Http\Controllers\Api\V1\PublicApi\StoreAdrRequestController;
use App\Http\Controllers\Api\V1\PublicApi\StoreMediationApplicationSubmissionController;
use App\Http\Controllers\Api\V1\PublicApi\StoreOnlineMediationApplicationController;
use App\Http\Controllers\Api\V1\PublicApi\StoreEnquiryController;
use App\Http\Controllers\Api\V1\PublicApi\StoreFeeQuoteRequestController;
use App\Http\Controllers\Api\V1\PublicApi\PublicContentController;
use App\Http\Controllers\Api\V1\PublicApi\StoreProfessionalApplicationController;
use App\Http\Controllers\Api\V1\PublicApi\PublicPaymentController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::prefix('public')->middleware('throttle:10,1')->group(function (): void {
        Route::get('/content', [PublicContentController::class, 'index']);
        Route::get('/mediation-application-documents', [PublicMediationApplicationDocumentController::class, 'index']);
        Route::post('/ai/mediation-assistant', PublicMediationAssistantController::class)->middleware('throttle:8,1');
        Route::post('/enquiries', StoreEnquiryController::class);
        Route::post('/fee-quote-requests', StoreFeeQuoteRequestController::class);
        Route::post('/adr-requests', StoreAdrRequestController::class);
        Route::post('/mediation-applications', StoreMediationApplicationSubmissionController::class)->middleware('throttle:5,1');
        Route::post('/online-mediation-applications', StoreOnlineMediationApplicationController::class)->middleware('throttle:5,1');
        Route::post('/professional-applications', StoreProfessionalApplicationController::class);
        Route::post('/payments/checkout', [PublicPaymentController::class, 'checkout']);
    });

    Route::get('/public/mediation-application-documents/{document}/download', [PublicMediationApplicationDocumentController::class, 'download'])
        ->whereNumber('document')->middleware('throttle:60,1');
    Route::get('/public/mediation-application-documents/{document}/download-word', [PublicMediationApplicationDocumentController::class, 'downloadWord'])
        ->whereNumber('document')->middleware('throttle:60,1');

    Route::prefix('public/payments')->group(function (): void {
        Route::get('/providers', [PublicPaymentController::class, 'providers'])->middleware('throttle:30,1');
        Route::get('/{reference}', [PublicPaymentController::class, 'status'])->where('reference', '[A-Za-z0-9-]+')->middleware('throttle:30,1');
        Route::post('/aamarpay/success', [PublicPaymentController::class, 'aamarpaySuccess'])->middleware('throttle:30,1');
        Route::post('/aamarpay/fail', [PublicPaymentController::class, 'aamarpayFail'])->middleware('throttle:30,1');
        Route::post('/aamarpay/cancel', [PublicPaymentController::class, 'aamarpayCancel'])->middleware('throttle:30,1');
        Route::post('/sslcommerz/success', [PublicPaymentController::class, 'sslSuccess'])->middleware('throttle:30,1');
        Route::post('/sslcommerz/fail', [PublicPaymentController::class, 'sslFail'])->middleware('throttle:30,1');
        Route::post('/sslcommerz/cancel', [PublicPaymentController::class, 'sslCancel'])->middleware('throttle:30,1');
        Route::post('/sslcommerz/ipn', [PublicPaymentController::class, 'sslIpn'])->middleware('throttle:60,1');
        Route::match(['get', 'post'], '/bkash/callback', [PublicPaymentController::class, 'bkashCallback'])->middleware('throttle:30,1');
    });

    Route::prefix('portal/invitations')->middleware('throttle:5,1')->group(function (): void {
        Route::post('/preview', [PortalInvitationController::class, 'preview']);
        Route::post('/accept', [PortalInvitationController::class, 'accept']);
    });

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::patch('/auth/profile', [AuthController::class, 'updateProfile'])->middleware('mfa.verified');
    });

    Route::prefix('admin')
        ->middleware(['auth:sanctum', 'role:super_admin,admin,intake_officer,case_manager,compliance_officer,content_manager,user_manager,partner_manager,finance_manager,mediator_coordinator', 'mfa.verified'])
        ->group(function (): void {
            Route::get('/dashboard', AdminDashboardController::class)->middleware('permission:dashboard.view');
            Route::prefix('files')->middleware('permission:files.view')->group(function (): void {
                Route::get('/', [AdminFileManagerController::class, 'index']);
                Route::get('/{kind}/{id}/download', [AdminFileManagerController::class, 'download'])->whereNumber('id');
            });
            Route::prefix('ai')->middleware('permission:ai.manage')->group(function (): void {
                Route::get('/overview', [AdminAiManagementController::class, 'overview']);
                Route::get('/providers', [AdminAiManagementController::class, 'providers']);
                Route::post('/providers', [AdminAiManagementController::class, 'storeProvider']);
                Route::patch('/providers/{provider}', [AdminAiManagementController::class, 'updateProvider']);
                Route::delete('/providers/{provider}', [AdminAiManagementController::class, 'deleteProvider']);
                Route::post('/providers/{provider}/test', [AdminAiManagementController::class, 'testProvider']);
                Route::get('/agents', [AdminAiManagementController::class, 'agents']);
                Route::patch('/agents/{agent}', [AdminAiManagementController::class, 'updateAgent']);
                Route::get('/knowledge', [AdminAiManagementController::class, 'knowledge']);
                Route::get('/activity', [AdminAiManagementController::class, 'activity']);
                Route::get('/security', [AdminAiManagementController::class, 'security']);
            });

            Route::get('/users', [AdminUserController::class, 'index'])->middleware('permission:users.view');
            Route::get('/roles', [AdminUserController::class, 'roles'])->middleware('permission:roles.view');
            Route::post('/users', [AdminUserController::class, 'store'])->middleware(['permission:users.manage', 'permission:roles.assign']);
            Route::patch('/users/{user}', [AdminUserController::class, 'update'])->middleware(['permission:users.manage', 'permission:roles.assign']);
            Route::get('/settings', [AdminSettingsController::class, 'index']);
            Route::patch('/settings', [AdminSettingsController::class, 'update']);
            Route::get('/settings/mediation-documents', [AdminMediationApplicationDocumentController::class, 'index'])->middleware('permission:settings.general.manage');
            Route::post('/settings/mediation-documents/{slot}', [AdminMediationApplicationDocumentController::class, 'store'])->middleware('permission:settings.general.manage');
            Route::delete('/settings/mediation-documents/{slot}', [AdminMediationApplicationDocumentController::class, 'destroy'])->middleware('permission:settings.general.manage');
            Route::get('/settings/payment-gateways', [AdminSettingsController::class, 'paymentGateways'])->middleware('permission:settings.integrations.manage');
            Route::put('/settings/payment-gateways/{provider}', [AdminSettingsController::class, 'updatePaymentGateway'])->middleware('permission:settings.integrations.manage');

            Route::get('/cms/entries', [AdminContentController::class, 'index']);
            Route::post('/cms/images', [AdminContentController::class, 'uploadImage']);
            Route::post('/cms/media', [AdminContentController::class, 'uploadEditorMedia']);
            Route::post('/cms/entries', [AdminContentController::class, 'store']);
            Route::patch('/cms/entries/{entry}', [AdminContentController::class, 'update']);
            Route::delete('/cms/entries/{entry}', [AdminContentController::class, 'destroy']);
            Route::get('/partners', [AdminPartnerController::class, 'index'])->middleware('permission:partners.view');
            Route::get('/partners/assignment-options', [AdminPartnerController::class, 'assignmentOptions'])->middleware(['permission:cases.view', 'permission:partners.manage']);
            Route::post('/partners', [AdminPartnerController::class, 'store'])->middleware('permission:partners.manage');
            Route::post('/cases/{case}/partner-assignments', [AdminPartnerController::class, 'assign'])->middleware(['permission:cases.view', 'permission:partners.manage']);
            Route::delete('/cases/{case}/partner-assignments/{assignment}', [AdminPartnerController::class, 'revoke'])->middleware(['permission:cases.view', 'permission:partners.manage']);

            Route::get('/professional-applications', [AdminProfessionalApplicationController::class, 'index'])->middleware('permission:intake.view');
            Route::patch('/professional-applications/{application}/status', [AdminProfessionalApplicationController::class, 'updateStatus'])->middleware(['permission:intake.view', 'permission:intake.manage']);
            Route::get('/payments', [AdminPaymentController::class, 'index'])->middleware('permission:finance.view');
            Route::post('/payments', [AdminPaymentController::class, 'store'])->middleware('permission:finance.manage');

            Route::prefix('communications')->middleware('permission:communications.manage')->group(function (): void {
                Route::get('/categories', [AdminCommunicationController::class, 'categories']);
                Route::get('/', [AdminCommunicationController::class, 'index']);
                Route::post('/send', [AdminCommunicationController::class, 'send'])->middleware('throttle:5,1');
            });

            Route::prefix('intake')->middleware('permission:intake.view')->group(function (): void {
                Route::get('/adr-requests', [AdminIntakeController::class, 'adrRequests']);
                Route::get('/online-mediation-applications', [AdminIntakeController::class, 'onlineMediationApplications']);
                Route::get('/online-mediation-applications/{id}', [AdminIntakeController::class, 'showOnlineMediationApplication'])->whereNumber('id');
                Route::patch('/online-mediation-applications/{id}/status', [AdminIntakeController::class, 'updateOnlineMediationApplicationStatus'])->whereNumber('id')->middleware('permission:intake.manage');
                Route::get('/mediation-applications', [AdminIntakeController::class, 'mediationApplications']);
                Route::get('/mediation-applications/{id}/download', [AdminIntakeController::class, 'downloadMediationApplication'])->whereNumber('id');
                Route::patch('/mediation-applications/{id}/status', [AdminIntakeController::class, 'updateMediationApplicationStatus'])->whereNumber('id')->middleware('permission:intake.manage');
                Route::patch('/adr-requests/{id}/status', [AdminIntakeController::class, 'updateAdrStatus'])->middleware('permission:intake.manage');
                Route::get('/enquiries', [AdminIntakeController::class, 'enquiries']);
                Route::patch('/enquiries/{id}/status', [AdminIntakeController::class, 'updateEnquiryStatus'])->middleware('permission:intake.manage');
                Route::get('/fee-quotes', [AdminIntakeController::class, 'feeQuotes']);
                Route::patch('/fee-quotes/{id}/status', [AdminIntakeController::class, 'updateFeeQuoteStatus'])->middleware('permission:intake.manage');
            });

            Route::middleware('permission:cases.view')->group(function (): void {
                Route::get('/organizations', [AdminCaseController::class, 'organizations']);
                Route::get('/cases/eligible-intake-requests', [AdminCaseController::class, 'eligibleIntakeRequests']);
                Route::get('/cases', [AdminCaseController::class, 'index']);
                Route::get('/cases/{case}', [AdminCaseController::class, 'show']);
                Route::get('/cases/{case}/audit', [AdminCaseController::class, 'auditTrail']);
            });

            Route::post('/cases', [AdminCaseController::class, 'store'])->middleware('permission:cases.file');

            Route::middleware('permission:cases.manage')->group(function (): void {
                Route::post('/organizations', [AdminCaseController::class, 'createOrganization']);
                Route::patch('/cases/{case}/parties/{party}/contact', [AdminCaseController::class, 'updatePartyContact']);
                Route::post('/cases/{case}/invitations', [AdminCaseController::class, 'invite']);
                Route::post('/cases/{case}/members/{member}/resend-invitation', [AdminCaseController::class, 'resendInvitation']);
                Route::delete('/cases/{case}/members/{member}', [AdminCaseController::class, 'revokeMember']);
                Route::post('/cases/{case}/institution-consent', [AdminCaseController::class, 'recordInstitutionConsent']);
                Route::post('/cases/{case}/register', [AdminCaseController::class, 'registerCase']);
                Route::post('/cases/{case}/commence', [AdminCaseController::class, 'commenceMediation']);
                Route::post('/cases/{case}/outcome', [AdminCaseController::class, 'closeCase']);
            });

            Route::post('/cases/{case}/mediator-invitations', [AdminCaseController::class, 'inviteMediator'])
                ->middleware('permission:mediators.manage');
            Route::post('/cases/{case}/members/{member}/resend-mediator-invitation', [AdminCaseController::class, 'resendInvitation'])
                ->middleware('permission:mediators.manage');
            Route::delete('/cases/{case}/mediators/{member}', [AdminCaseController::class, 'revokeMediatorMember'])
                ->middleware('permission:mediators.manage');
            Route::post('/cases/{case}/mediator-appointments', [AdminCaseController::class, 'appointMediator'])
                ->middleware('permission:mediators.manage');

            Route::middleware('permission:cases.documents.manage')->group(function (): void {
                Route::post('/cases/{case}/documents', [AdminCaseController::class, 'uploadDocument']);
                Route::get('/cases/{case}/documents/{document}/download', [AdminCaseController::class, 'downloadDocument']);
            });

            Route::middleware('permission:calendar.manage')->group(function (): void {
                Route::post('/cases/{case}/hearings', [AdminCaseController::class, 'createHearing']);
                Route::patch('/cases/{case}/hearings/{hearing}', [AdminCaseController::class, 'rescheduleHearing']);
                Route::patch('/cases/{case}/hearings/{hearing}/status', [AdminCaseController::class, 'updateHearingStatus']);
            });
        });

    Route::prefix('portal')
        ->middleware(['auth:sanctum', 'role:super_admin,admin,case_manager,client,bank_representative,finance_company_representative,borrower,authorised_representative,mediator', 'mfa.verified'])
        ->group(function (): void {
            Route::get('/cases', [PortalCaseController::class, 'index']);
            Route::get('/cases/{case}', [PortalCaseController::class, 'show']);
            Route::post('/cases/{case}/consent', [PortalCaseController::class, 'submitConsent']);
            Route::post('/cases/{case}/conflict-declaration', [PortalCaseController::class, 'submitConflictDeclaration']);
            Route::post('/cases/{case}/appointment/accept', [PortalCaseController::class, 'acceptAppointment']);
            Route::post('/cases/{case}/appointment/decline', [PortalCaseController::class, 'declineAppointment']);
            Route::post('/cases/{case}/documents', [PortalCaseController::class, 'uploadDocument']);
            Route::get('/cases/{case}/documents/{document}/download', [PortalCaseController::class, 'downloadDocument']);
            Route::get('/documents', [ClientDocumentController::class, 'index'])->middleware('role:client,bank_representative,finance_company_representative,borrower,authorised_representative');
            Route::post('/documents', [ClientDocumentController::class, 'upload'])->middleware('role:client,bank_representative,finance_company_representative,borrower,authorised_representative');
            Route::get('/documents/{document}/download', [ClientDocumentController::class, 'download'])->middleware('role:client,bank_representative,finance_company_representative,borrower,authorised_representative');
        });

    Route::prefix('partner')->middleware(['auth:sanctum', 'role:partner_user', 'mfa.verified'])->group(function (): void {
        Route::get('/assignments', [PartnerPortalController::class, 'index']);
        Route::post('/assignments/{assignment}/accept', [PartnerPortalController::class, 'accept']);
        Route::get('/cases/{case}', [PartnerPortalController::class, 'show']);
        Route::get('/cases/{case}/documents/{document}/download', [PartnerPortalController::class, 'downloadDocument']);
    });
});
