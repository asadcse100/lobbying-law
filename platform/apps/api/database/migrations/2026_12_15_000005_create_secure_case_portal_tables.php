<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('organizations', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 190);
            $table->string('type', 40)->index();
            $table->string('registration_number', 100)->nullable()->unique();
            $table->string('status', 24)->default('active')->index();
            $table->timestamps();
        });

        Schema::create('organization_user', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('membership_role', 40);
            $table->timestamp('accepted_at')->nullable();
            $table->timestamp('revoked_at')->nullable();
            $table->timestamps();
            $table->unique(['organization_id', 'user_id']);
        });

        Schema::create('mediation_cases', function (Blueprint $table): void {
            $table->id();
            $table->string('reference', 32)->unique();
            $table->foreignId('adr_request_id')->nullable()->unique()->constrained('adr_requests')->nullOnDelete();
            $table->string('title', 190);
            $table->text('summary');
            $table->string('dispute_category', 80)->index();
            $table->string('claim_amount_band', 80)->nullable();
            $table->string('status', 32)->default('consent_pending')->index();
            $table->string('confidentiality_level', 24)->default('confidential');
            $table->timestamp('institution_consent_at')->nullable();
            $table->foreignId('institution_consent_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('institution_consent_reference', 120)->nullable();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->timestamp('registered_at')->nullable();
            $table->timestamp('closed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('case_parties', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('mediation_case_id')->constrained()->cascadeOnDelete();
            $table->foreignId('organization_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('party_type', 40);
            $table->string('name', 190);
            $table->string('email', 190)->index();
            $table->string('phone', 40)->nullable();
            $table->boolean('consent_required')->default(true);
            $table->timestamps();
            $table->index(['mediation_case_id', 'party_type']);
        });

        Schema::create('case_members', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('mediation_case_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('case_party_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('organization_id')->nullable()->constrained()->nullOnDelete();
            $table->string('membership_role', 40);
            $table->string('access_level', 32)->default('standard');
            $table->timestamp('invited_at')->nullable();
            $table->timestamp('accepted_at')->nullable();
            $table->timestamp('revoked_at')->nullable();
            $table->timestamps();
            $table->unique(['mediation_case_id', 'user_id']);
            $table->index(['user_id', 'accepted_at', 'revoked_at']);
        });

        Schema::create('case_consents', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('mediation_case_id')->constrained()->cascadeOnDelete();
            $table->foreignId('case_party_id')->constrained()->cascadeOnDelete();
            $table->foreignId('signed_by_user_id')->constrained('users')->restrictOnDelete();
            $table->string('consent_type', 32)->default('mediation');
            $table->string('decision', 24);
            $table->string('terms_version', 40);
            $table->char('terms_sha256', 64);
            $table->string('signature_method', 40)->default('authenticated_portal');
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 500)->nullable();
            $table->timestamp('signed_at');
            $table->timestamps();
            $table->index(['mediation_case_id', 'case_party_id', 'consent_type', 'signed_at'], 'case_consent_party_type_signed_idx');
        });

        Schema::create('mediator_conflict_declarations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('mediation_case_id')->constrained()->cascadeOnDelete();
            $table->foreignId('mediator_user_id')->constrained('users')->cascadeOnDelete();
            $table->string('declaration', 24);
            $table->text('statement')->nullable();
            $table->timestamp('declared_at');
            $table->timestamps();
            $table->unique(['mediation_case_id', 'mediator_user_id'], 'mediator_case_user_unique');
        });

        Schema::create('mediator_appointments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('mediation_case_id')->constrained()->cascadeOnDelete();
            $table->foreignId('mediator_user_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('proposed_by_user_id')->constrained('users')->restrictOnDelete();
            $table->string('status', 24)->default('proposed')->index();
            $table->timestamp('conflict_cleared_at');
            $table->timestamp('accepted_at')->nullable();
            $table->timestamp('appointed_at')->nullable();
            $table->timestamp('ended_at')->nullable();
            $table->timestamps();
            $table->index(['mediation_case_id', 'status']);
        });

        Schema::create('case_hearings', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('mediation_case_id')->constrained()->cascadeOnDelete();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->string('title', 190);
            $table->timestamp('starts_at');
            $table->unsignedSmallInteger('duration_minutes')->default(60);
            $table->string('channel', 24)->default('in_person');
            $table->text('venue_or_join_instructions')->nullable();
            $table->string('status', 24)->default('scheduled')->index();
            $table->text('internal_notes')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
            $table->index(['mediation_case_id', 'starts_at']);
        });

        Schema::create('case_documents', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('mediation_case_id')->constrained()->cascadeOnDelete();
            $table->foreignId('uploaded_by')->constrained('users')->restrictOnDelete();
            $table->string('original_filename', 190);
            $table->string('storage_path', 500)->unique();
            $table->string('mime_type', 120);
            $table->unsignedBigInteger('size_bytes');
            $table->char('sha256', 64);
            $table->string('document_type', 40)->default('supporting');
            $table->string('visibility', 24)->default('case_members');
            $table->string('scan_status', 24)->default('pending')->index();
            $table->timestamp('scanned_at')->nullable();
            $table->timestamps();
            $table->index(['mediation_case_id', 'visibility', 'scan_status']);
        });

        Schema::create('portal_invitations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('mediation_case_id')->constrained()->cascadeOnDelete();
            $table->foreignId('case_member_id')->constrained()->cascadeOnDelete();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->char('token_sha256', 64)->unique();
            $table->timestamp('expires_at');
            $table->timestamp('accepted_at')->nullable();
            $table->timestamp('revoked_at')->nullable();
            $table->timestamps();
            $table->index(['mediation_case_id', 'expires_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('portal_invitations');
        Schema::dropIfExists('case_documents');
        Schema::dropIfExists('case_hearings');
        Schema::dropIfExists('mediator_appointments');
        Schema::dropIfExists('mediator_conflict_declarations');
        Schema::dropIfExists('case_consents');
        Schema::dropIfExists('case_members');
        Schema::dropIfExists('case_parties');
        Schema::dropIfExists('mediation_cases');
        Schema::dropIfExists('organization_user');
        Schema::dropIfExists('organizations');
    }
};
