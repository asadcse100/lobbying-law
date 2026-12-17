<?php

namespace Tests\Feature;

use App\Mail\CommunicationCampaignMail;
use App\Models\AdrRequest;
use App\Models\CommunicationCampaign;
use App\Models\Enquiry;
use App\Models\ProfessionalApplication;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class AdminProfileAndCommunicationsTest extends TestCase
{
    use RefreshDatabase;

    private function staff(string $role = 'admin', string $email = 'communications-admin@example.test'): User
    {
        return User::query()->forceCreate([
            'name' => 'Communications Administrator',
            'email' => $email,
            'password' => 'a-long-current-password',
            'role' => $role,
            'is_active' => true,
            'two_factor_secret' => 'confirmed-test-secret',
            'two_factor_confirmed_at' => now(),
        ]);
    }

    public function test_admin_can_update_own_profile_only_after_current_password_confirmation(): void
    {
        $admin = $this->staff();

        $this->actingAs($admin)->patchJson('/api/v1/auth/profile', [
            'name' => 'Updated Administrator',
            'email' => 'updated-admin@example.test',
            'current_password' => 'incorrect-password',
        ])->assertUnprocessable()->assertJsonValidationErrors(['current_password']);

        $this->patchJson('/api/v1/auth/profile', [
            'name' => 'Updated Administrator',
            'email' => 'updated-admin@example.test',
            'phone' => '+8801712345678',
            'email_updates_consent' => true,
            'sms_updates_consent' => true,
            'current_password' => 'a-long-current-password',
            'new_password' => 'a-new-admin-password-that-is-long',
            'new_password_confirmation' => 'a-new-admin-password-that-is-long',
        ])->assertOk()
            ->assertJsonPath('data.user.name', 'Updated Administrator')
            ->assertJsonPath('data.user.email', 'updated-admin@example.test')
            ->assertJsonPath('data.user.phone', '+8801712345678')
            ->assertJsonPath('data.user.email_updates_consent', true)
            ->assertJsonPath('data.user.sms_updates_consent', true);

        $admin->refresh();
        $this->assertSame('Updated Administrator', $admin->name);
        $this->assertSame('updated-admin@example.test', $admin->email);
        $this->assertSame('+8801712345678', $admin->phone);
        $this->assertTrue($admin->email_updates_consent);
        $this->assertTrue($admin->sms_updates_consent);
        $this->assertNull($admin->email_verified_at);
        $this->assertTrue(Hash::check('a-new-admin-password-that-is-long', $admin->password));
        $this->assertDatabaseHas('admin_audit_logs', [
            'user_id' => $admin->id,
            'action' => 'account.profile_updated',
        ]);
    }

    public function test_communications_permission_is_restricted_to_authorised_administrators(): void
    {
        $editor = $this->staff('content_manager', 'content-editor-communications@example.test');

        $this->actingAs($editor)->getJson('/api/v1/admin/communications/categories')->assertForbidden();
        $this->getJson('/api/v1/admin/communications')->assertForbidden();

        $this->assertDatabaseCount('communication_campaigns', 0);
    }

    public function test_category_counts_include_only_records_with_contact_consent(): void
    {
        $admin = $this->staff();
        Enquiry::query()->create([
            'reference' => 'ENQ-CONSENT-001',
            'name' => 'Consented Contact',
            'email' => 'consented@example.test',
            'phone' => '+8801712345678',
            'message' => 'Please contact our office.',
            'privacy_consent' => true,
            'email_updates_consent' => true,
            'sms_updates_consent' => true,
        ]);
        Enquiry::query()->create([
            'reference' => 'ENQ-NO-CONSENT-01',
            'name' => 'Non Consented Contact',
            'email' => 'not-consented@example.test',
            'phone' => '+8801812345678',
            'message' => 'Privacy consent alone is not a channel opt-in.',
            'privacy_consent' => true,
            'email_updates_consent' => false,
            'sms_updates_consent' => false,
        ]);

        $this->actingAs($admin)->getJson('/api/v1/admin/communications/categories')
            ->assertOk()
            ->assertJsonPath('data.4.code', 'enquiries')
            ->assertJsonPath('data.4.email_count', 1)
            ->assertJsonPath('data.4.sms_count', 1);
    }

    public function test_email_campaign_sends_only_to_consented_enquiries_and_masks_delivery_identifier(): void
    {
        config(['mail.default' => 'smtp', 'mail.mailers.smtp.transport' => 'smtp']);
        Mail::fake();

        $admin = $this->staff();
        Enquiry::query()->create([
            'reference' => 'ENQ-MAIL-001',
            'name' => 'Consent Mail Recipient',
            'email' => 'contact@example.test',
            'phone' => '+8801712345678',
            'message' => 'Contact allowed.',
            'privacy_consent' => true,
            'email_updates_consent' => true,
        ]);
        Enquiry::query()->create([
            'reference' => 'ENQ-MAIL-002',
            'name' => 'No Consent Mail Recipient',
            'email' => 'not-allowed@example.test',
            'message' => 'Email updates not opted in.',
            'privacy_consent' => true,
            'email_updates_consent' => false,
        ]);

        $this->actingAs($admin)->postJson('/api/v1/admin/communications/send', [
            'recipient_category' => 'enquiries',
            'channels' => ['email'],
            'subject' => 'Service update',
            'message' => '<p>Important <strong>service update</strong>.</p>',
            'confirm_send' => true,
        ])->assertOk()
            ->assertJsonPath('data.status', 'sent')
            ->assertJsonPath('data.total_recipients', 1)
            ->assertJsonPath('data.sent_count', 1)
            ->assertJsonPath('data.failed_count', 0);

        $campaign = CommunicationCampaign::query()->firstOrFail();
        $this->assertSame('sent', $campaign->status);
        $this->assertDatabaseHas('communication_deliveries', [
            'campaign_id' => $campaign->id,
            'channel' => 'email',
            'recipient_masked' => 'c***@example.test',
            'status' => 'sent',
        ]);
        $this->assertDatabaseMissing('communication_deliveries', [
            'campaign_id' => $campaign->id,
            'recipient_masked' => 'contact@example.test',
        ]);
        Mail::assertSent(CommunicationCampaignMail::class, fn (CommunicationCampaignMail $mail): bool => $mail->hasTo('contact@example.test'));
        Mail::assertNotSent(CommunicationCampaignMail::class, fn (CommunicationCampaignMail $mail): bool => $mail->hasTo('not-allowed@example.test'));
    }

    public function test_sms_campaign_requires_a_configured_gateway_and_sends_to_consent_checked_applicants(): void
    {
        $admin = $this->staff();
        AdrRequest::query()->create([
            'reference' => 'ADR-SMS-CONSENT-01',
            'applicant_type' => 'bank',
            'applicant_name' => 'SMS Consent Applicant',
            'email' => 'sms@example.test',
            'phone' => '+8801712345678',
            'dispute_category' => 'commercial_dispute',
            'summary' => 'A consented applicant record.',
            'consent_to_contact_at' => now(),
            'sms_updates_consent' => true,
            'status' => 'received',
        ]);

        $this->actingAs($admin)->postJson('/api/v1/admin/communications/send', [
            'recipient_category' => 'mediation_applicants',
            'channels' => ['sms'],
            'message' => '<p>Mediation update</p>',
            'confirm_send' => true,
        ])->assertUnprocessable()->assertJsonValidationErrors(['channels']);

        $this->assertDatabaseCount('communication_campaigns', 0);

        config([
            'services.sms_gateway.url' => 'https://sms.example.test/send',
            'services.sms_gateway.token' => 'test-sms-token',
            'services.sms_gateway.sender_id' => 'LLCA',
        ]);
        Http::fake(['sms.example.test/*' => Http::response(['accepted' => true], 200)]);

        $this->postJson('/api/v1/admin/communications/send', [
            'recipient_category' => 'mediation_applicants',
            'channels' => ['sms'],
            'message' => '<p>Mediation update</p>',
            'confirm_send' => true,
        ])->assertOk()
            ->assertJsonPath('data.total_recipients', 1)
            ->assertJsonPath('data.sent_count', 1);

        Http::assertSent(fn ($request): bool =>
            $request->url() === 'https://sms.example.test/send'
            && $request['to'] === '+8801712345678'
            && $request['sender_id'] === 'LLCA'
        );
        $this->assertDatabaseHas('communication_deliveries', [
            'channel' => 'sms',
            'recipient_masked' => '***678',
            'status' => 'sent',
        ]);
        $this->assertDatabaseMissing('communication_deliveries', [
            'recipient_masked' => '+8801712345678',
        ]);
    }
}
