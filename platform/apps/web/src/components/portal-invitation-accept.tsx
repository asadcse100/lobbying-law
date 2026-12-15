"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type InvitationPreview = {
  name: string;
  email: string;
  case_reference: string;
  password_required: boolean;
  expires_at: string;
};

export default function PortalInvitationAccept({ locale, token }: { locale: Locale; token: string }) {
  const bn = locale === "bn";
  const router = useRouter();
  const [preview, setPreview] = useState<InvitationPreview | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    let active = true;
    if (!token) {
      setError(bn ? "আমন্ত্রণ লিংকটি অসম্পূর্ণ।" : "The invitation link is incomplete.");
      setLoading(false);
      return;
    }

    apiRequest<{ data: InvitationPreview }>("/api/v1/portal/invitations/preview?token=" + encodeURIComponent(token))
      .then((result) => {
        if (active) setPreview(result.data);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "This invitation is invalid or expired.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [bn, token]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = data.get("password")?.toString() ?? "";
    const passwordConfirmation = data.get("password_confirmation")?.toString() ?? "";

    if (preview?.password_required && password !== passwordConfirmation) {
      setError(bn ? "দুটি পাসওয়ার্ড এক নয়।" : "The password confirmation does not match.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      await apiRequest("/api/v1/portal/invitations/accept", {
        method: "POST",
        body: {
          token,
          ...(preview?.password_required ? { password, password_confirmation: passwordConfirmation } : {}),
        },
        csrf: true,
      });
      setAccepted(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to accept this invitation.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <div className="auth-card"><p>{bn ? "আমন্ত্রণ যাচাই হচ্ছে…" : "Verifying invitation…"}</p></div>;

  if (accepted) {
    return <div className="auth-card">
      <span className="section-index">INVITATION ACCEPTED</span>
      <h2>{bn ? "আমন্ত্রণ গ্রহণ করা হয়েছে" : "Invitation accepted"}</h2>
      <p>{bn ? "এখন সাইন ইন করে authenticator MFA সম্পন্ন করুন। MFA সম্পন্ন না হওয়া পর্যন্ত কোনো কেস তথ্য দেখা যাবে না।" : "Now sign in and complete authenticator MFA. No case information is available until MFA is confirmed."}</p>
      <button className="button" type="button" onClick={() => router.push("/" + locale + "/admin/login")}>{bn ? "সাইন ইন করুন" : "Continue to sign in"} ↗</button>
    </div>;
  }

  if (error && !preview) {
    return <div className="auth-card">
      <span className="section-index">SECURE INVITATION</span>
      <h2>{bn ? "আমন্ত্রণ যাচাই করা যায়নি" : "Invitation unavailable"}</h2>
      <p className="form-error">{error}</p>
      <Link className="text-link" href={"/" + locale + "/portal"}>{bn ? "কেস পোর্টালে ফিরে যান" : "Return to the case portal"} ↗</Link>
    </div>;
  }

  return <div className="auth-card">
    <span className="section-index">LLCA / SINGLE-USE INVITATION</span>
    <h2>{bn ? "কেস পোর্টালের আমন্ত্রণ" : "Accept your case invitation"}</h2>
    <p>{bn ? "আপনার আমন্ত্রণের তথ্য যাচাই করুন। এই লিংকটি নির্দিষ্ট কেসের জন্য এবং ৭২ ঘণ্টার মধ্যে ব্যবহার করতে হবে।" : "Review the invitation details. This single-use link is case-specific and expires after 72 hours."}</p>
    <div className="portal-invite-summary">
      <span><small>{bn ? "ব্যবহারকারী" : "Account"}</small><strong>{preview?.name}</strong><span>{preview?.email}</span></span>
      <span><small>{bn ? "কেস রেফারেন্স" : "Case reference"}</small><strong>{preview?.case_reference}</strong></span>
      <small>{bn ? "মেয়াদ শেষ" : "Expires"}: {preview ? new Date(preview.expires_at).toLocaleString(bn ? "bn-BD" : "en-GB") : ""}</small>
    </div>
    <form className="request-form auth-form" onSubmit={submit}>
      {preview?.password_required && <>
        <label>{bn ? "নতুন পাসওয়ার্ড (কমপক্ষে ১৪ অক্ষর)" : "Set a password (at least 14 characters)"}
          <input name="password" type="password" required minLength={14} maxLength={128} autoComplete="new-password" />
        </label>
        <label>{bn ? "পাসওয়ার্ড নিশ্চিত করুন" : "Confirm password"}
          <input name="password_confirmation" type="password" required minLength={14} maxLength={128} autoComplete="new-password" />
        </label>
      </>}
      <button className="button" type="submit" disabled={busy}>{busy ? (bn ? "গ্রহণ হচ্ছে…" : "Accepting…") : (bn ? "আমন্ত্রণ গ্রহণ করুন" : "Accept invitation")} ↗</button>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
    <small className="auth-security-note">{bn ? "আমন্ত্রণ গ্রহণের পরও কেস দেখতে authenticator MFA বাধ্যতামূলক।" : "Authenticator MFA is mandatory before any case information can be viewed."}</small>
  </div>;
}
