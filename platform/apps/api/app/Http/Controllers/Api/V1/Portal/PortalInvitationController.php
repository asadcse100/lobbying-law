<?php

namespace App\Http\Controllers\Api\V1\Portal;

use App\Http\Controllers\Controller;
use App\Models\CaseMember;
use App\Services\CaseAuditRecorder;
use App\Models\PortalInvitation;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PortalInvitationController extends Controller
{
    public function preview(Request $request): JsonResponse
    {
        $validated = $request->validate(['token' => ['required', 'string', 'size:64']]);

        $invitation = $this->findInvitation($validated['token']);

        return response()->json([
            'data' => [
                'name' => $invitation->member->user->name,
                'email' => $invitation->member->user->email,
                'membership_role' => $invitation->member->membership_role,
                'case_reference' => $invitation->mediationCase->reference,
                'password_required' => ! $invitation->member->user->is_active,
                'expires_at' => $invitation->expires_at,
            ],
        ])->header('Cache-Control', 'no-store, private, max-age=0')
            ->header('Pragma', 'no-cache')
            ->header('Referrer-Policy', 'no-referrer');
    }

    public function accept(Request $request, CaseAuditRecorder $audit): JsonResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string', 'size:64'],
            'password' => ['nullable', 'string', 'min:14', 'max:128', 'confirmed'],
        ]);

        $invitation = $this->findInvitation($validated['token']);

        DB::transaction(function () use ($request, $invitation, $validated, $audit): void {
            $locked = PortalInvitation::query()->lockForUpdate()->findOrFail($invitation->id);
            $member = CaseMember::query()->lockForUpdate()->findOrFail($locked->case_member_id);
            $user = User::query()->lockForUpdate()->findOrFail($member->user_id);

            if (
                $locked->accepted_at
                || $locked->revoked_at
                || $locked->expires_at->isPast()
                || $member->revoked_at
            ) {
                throw ValidationException::withMessages([
                    'token' => ['This invitation is expired, revoked or already used.'],
                ]);
            }

            if (! $user->is_active && ! $user->portal_activation_pending) {
                throw ValidationException::withMessages([
                    'token' => ['This account was disabled by an administrator. Contact the case manager before accepting an invitation.'],
                ]);
            }

            if (! $user->is_active) {
                if (empty($validated['password'])) {
                    throw ValidationException::withMessages([
                        'password' => ['Set a password with at least 14 characters to activate this account.'],
                    ]);
                }

                $user->forceFill([
                    'password' => Hash::make($validated['password']),
                    'is_active' => true,
                    'portal_activation_pending' => false,
                    'email_verified_at' => now(),
                ])->save();
            }

            $member->forceFill([
                'accepted_at' => now(),
                'access_level' => $member->membership_role === 'mediator' ? 'conflict_screening' : 'standard',
            ])->save();

            $locked->forceFill(['accepted_at' => now()])->save();

            if ($member->organization_id) {
                $user->organizations()->syncWithoutDetaching([
                    $member->organization_id => [
                        'membership_role' => $member->membership_role,
                        'accepted_at' => now(),
                        'revoked_at' => null,
                    ],
                ]);
            }

            $audit->record($request, $invitation->mediationCase, 'portal_invitation.accepted', [], [
                'invitation_id' => $locked->id,
                'case_member_id' => $member->id,
                'user_id' => $user->id,
                'membership_role' => $member->membership_role,
            ]);
        });

        return response()->json([
            'message' => 'Invitation accepted. Sign in and complete authenticator MFA before opening case information.',
            'data' => [
                'email' => $invitation->member->user->email,
                'login_required' => true,
                'mfa_required' => true,
            ],
        ])->header('Cache-Control', 'no-store, private, max-age=0')
            ->header('Pragma', 'no-cache')
            ->header('Referrer-Policy', 'no-referrer');
    }

    private function findInvitation(string $token): PortalInvitation
    {
        $invitation = PortalInvitation::query()
            ->with(['member.user', 'mediationCase'])
            ->where('token_sha256', hash('sha256', $token))
            ->first();

        if (
            ! $invitation
            || $invitation->accepted_at
            || $invitation->revoked_at
            || $invitation->expires_at->isPast()
            || ! $invitation->member
            || $invitation->member->revoked_at
        ) {
            abort(404, 'This invitation is invalid, expired or already used.');
        }

        return $invitation;
    }
}
