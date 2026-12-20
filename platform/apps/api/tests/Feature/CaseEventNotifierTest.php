<?php

namespace Tests\Feature;

use App\Mail\CaseEventUpdateMail;
use App\Models\CaseMember;
use App\Models\MediationCase;
use App\Models\User;
use App\Services\CaseEventNotifier;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class CaseEventNotifierTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_active_accepted_and_opted_in_case_members_receive_updates(): void
    {
        Mail::fake();
        Http::fake();

        config([
            'services.web_app_url' => 'https://portal.example.test',
            'services.sms_gateway.url' => 'https://sms.example.test/messages',
            'services.sms_gateway.token' => 'test-token',
            'services.sms_gateway.sender_id' => 'LLCA',
        ]);

        $actor = $this->makeUser('Case Manager', 'manager@example.test', false, false);
        $case = $this->makeCase($actor);

        $emailMember = $this->makeUser('Email Recipient', 'email-recipient@example.test', true, false);
        $smsMember = $this->makeUser('SMS Recipient', 'sms-recipient@example.test', false, true, '+8801712345678');
        $optedOutMember = $this->makeUser('Opted Out', 'opted-out@example.test', false, false);
        $revokedMember = $this->makeUser('Revoked Member', 'revoked@example.test', true, true, '+8801812345678');
        $pendingMember = $this->makeUser('Pending Member', 'pending@example.test', true, false);
        $actorMember = $this->makeUser('Actor Member', 'actor-member@example.test', true, false);

        $this->addMember($case, $emailMember, 'borrower');
        $this->addMember($case, $smsMember, 'bank_representative');
        $this->addMember($case, $optedOutMember, 'authorised_representative');
        $this->addMember($case, $revokedMember, 'finance_company_representative', true);
        $this->addMember($case, $pendingMember, 'borrower', false, false);
        $this->addMember($case, $actorMember, 'borrower');

        $notifier = app(CaseEventNotifier::class);
        $notifier->notify($case->id, 'mediation_case.commenced', $actorMember->id, 9001);

        // Re-dispatching the same audit event must not create duplicate deliveries.
        $notifier->notify($case->id, 'mediation_case.commenced', $actorMember->id, 9001);

        Mail::assertSent(CaseEventUpdateMail::class, function (CaseEventUpdateMail $mail) use ($emailMember): bool {
            return $mail->hasTo($emailMember->email)
                && ! str_contains($mail->render(), 'CASE-NOTIFICATION-PRIVATE')
                && ! str_contains($mail->render(), 'Confidential client dispute');
        });
        Mail::assertSentCount(1);
        Mail::assertNotSent(CaseEventUpdateMail::class, fn (CaseEventUpdateMail $mail): bool => $mail->hasTo('opted-out@example.test'));
        Mail::assertNotSent(CaseEventUpdateMail::class, fn (CaseEventUpdateMail $mail): bool => $mail->hasTo('revoked@example.test'));
        Mail::assertNotSent(CaseEventUpdateMail::class, fn (CaseEventUpdateMail $mail): bool => $mail->hasTo('pending@example.test'));
        Mail::assertNotSent(CaseEventUpdateMail::class, fn (CaseEventUpdateMail $mail): bool => $mail->hasTo('actor-member@example.test'));

        Http::assertSent(function ($request): bool {
            return $request->url() === 'https://sms.example.test/messages'
                && $request['to'] === '+8801712345678'
                && str_contains((string) $request['message'], 'secure case portal')
                && ! str_contains((string) $request['message'], 'CASE-NOTIFICATION-PRIVATE')
                && ! str_contains((string) $request['message'], 'Confidential client dispute');
        });
        Http::assertSentCount(1);
    }

    private function makeUser(string $name, string $email, bool $emailConsent, bool $smsConsent, ?string $phone = null): User
    {
        $user = User::query()->create([
            'name' => $name,
            'email' => $email,
            'phone' => $phone,
            'password' => Hash::make('test-password-which-is-long-enough'),
            'role' => 'borrower',
            'is_active' => true,
            'email_updates_consent' => $emailConsent,
            'sms_updates_consent' => $smsConsent,
        ]);

        // Email verification is intentionally not mass assignable on the User model.
        $user->forceFill(['email_verified_at' => now()])->save();

        return $user;
    }

    private function makeCase(User $creator): MediationCase
    {
        return MediationCase::query()->create([
            'reference' => 'CASE-NOTIFICATION-PRIVATE',
            'title' => 'Confidential client dispute',
            'summary' => 'Private case summary that must never be included in an external notification.',
            'dispute_category' => 'commercial',
            'claim_amount_band' => 'confidential',
            'status' => 'registered',
            'confidentiality_level' => 'restricted',
            'created_by' => $creator->id,
            'registered_at' => now(),
        ]);
    }

    private function addMember(
        MediationCase $case,
        User $user,
        string $role,
        bool $revoked = false,
        bool $accepted = true,
    ): CaseMember {
        return CaseMember::query()->create([
            'mediation_case_id' => $case->id,
            'user_id' => $user->id,
            'membership_role' => $role,
            'access_level' => 'standard',
            'invited_at' => now(),
            'accepted_at' => $accepted ? now() : null,
            'revoked_at' => $revoked ? now() : null,
        ]);
    }
}
