"use client";

import { FormEvent, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Preview = { name: string; email: string; membership_role: string; case_reference: string; password_required: boolean; expires_at: string };

function subscribeToInvitationHash(callback: () => void): () => void {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function invitationTokenSnapshot(): string {
  return new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "";
}

function invitationTokenServerSnapshot(): string {
  return "";
}

export default function PortalInvitationAccept({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const router = useRouter();
  const token = useSyncExternalStore(subscribeToInvitationHash, invitationTokenSnapshot, invitationTokenServerSnapshot);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [loadedToken, setLoadedToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    apiRequest<{ data: Preview }>("/api/v1/portal/invitations/preview", {
      method: "POST",
      body: { token },
      csrf: true,
    })
      .then((result) => { if (active) setPreview(result.data); })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : "Invitation unavailable."); })
      .finally(() => { if (active) setLoadedToken(token); });
    return () => { active = false; };
  }, [token]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") ?? "");
    const confirmation = String(data.get("password_confirmation") ?? "");
    if (preview?.password_required && password !== confirmation) {
      setError(bn ? "দুটি পাসওয়ার্ড এক নয়।" : "Password confirmation does not match.");
      return;
    }
    setBusy(true); setError("");
    try {
      await apiRequest("/api/v1/portal/invitations/accept", {
        method: "POST",
        body: { token, ...(preview?.password_required ? { password, password_confirmation: confirmation } : {}) },
        csrf: true,
      });
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      setAccepted(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to accept invitation.");
    } finally { setBusy(false); }
  }

  if (!token) return <div className="auth-card"><p className="form-error">{bn ? "আমন্ত্রণ লিংকটি অসম্পূর্ণ।" : "Invitation link is incomplete."}</p></div>;
  if (loadedToken !== token) return <div className="auth-card"><p>{bn ? "আমন্ত্রণ যাচাই হচ্ছে…" : "Verifying invitation…"}</p></div>;
  if (accepted) return <div className="auth-card">
    <span className="section-index">INVITATION ACCEPTED</span>
    <h2>{bn ? "আমন্ত্রণ গ্রহণ করা হয়েছে" : "Invitation accepted"}</h2>
    <p>{bn ? "এখন সাইন ইন করে authenticator MFA সম্পন্ন করুন। MFA সম্পন্ন না হওয়া পর্যন্ত কেস তথ্য দেখা যাবে না।" : "Sign in and complete authenticator MFA before viewing any case information."}</p>
    <button className="button" type="button" onClick={() => router.push("/" + locale + (preview?.membership_role === "mediator" ? "/mediator/login" : "/client/login"))}>{bn ? "সাইন ইন করুন" : "Continue to sign in"} ↗</button>
  </div>;
  if (!preview) return <div className="auth-card">
    <span className="section-index">SECURE INVITATION</span>
    <h2>{bn ? "আমন্ত্রণ যাচাই করা যায়নি" : "Invitation unavailable"}</h2>
    <p className="form-error">{error || (bn ? "লিংকটি মেয়াদোত্তীর্ণ বা ইতোমধ্যে ব্যবহৃত।" : "The link may be expired or already used.")}</p>
  </div>;

  return <div className="auth-card">
    <span className="section-index">LLCA / SINGLE-USE INVITATION</span>
    <h2>{bn ? "কেস পোর্টালের আমন্ত্রণ" : "Accept your case invitation"}</h2>
    <p>{bn ? "এই আমন্ত্রণটি ৭২ ঘণ্টার মধ্যে ব্যবহার করতে হবে।" : "This single-use invitation expires after 72 hours."}</p>
    <div className="portal-invite-summary">
      <span><small>{bn ? "ব্যবহারকারী" : "Account"}</small><strong>{preview.name}</strong><span>{preview.email}</span></span>
      <span><small>{bn ? "কেস রেফারেন্স" : "Case reference"}</small><strong>{preview.case_reference}</strong></span>
      <small>{bn ? "মেয়াদ শেষ" : "Expires"}: {new Date(preview.expires_at).toLocaleString(bn ? "bn-BD" : "en-GB")}</small>
    </div>
    <form className="request-form auth-form" onSubmit={submit}>
      {preview.password_required && <>
        <label>{bn ? "নতুন পাসওয়ার্ড (কমপক্ষে ১৪ অক্ষর)" : "Set password (at least 14 characters)"}<input name="password" type="password" required minLength={14} maxLength={128} autoComplete="new-password" /></label>
        <label>{bn ? "পাসওয়ার্ড নিশ্চিত করুন" : "Confirm password"}<input name="password_confirmation" type="password" required minLength={14} maxLength={128} autoComplete="new-password" /></label>
      </>}
      <button className="button" type="submit" disabled={busy}>{busy ? (bn ? "গ্রহণ হচ্ছে…" : "Accepting…") : (bn ? "আমন্ত্রণ গ্রহণ করুন" : "Accept invitation")} ↗</button>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
    <small className="auth-security-note">{bn ? "কেস দেখার আগে authenticator MFA বাধ্যতামূলক।" : "Authenticator MFA is mandatory before case access."}</small>
  </div>;
}
