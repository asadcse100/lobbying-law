"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Props = { locale: Locale };

export default function AdminLoginForm({ locale }: Props) {
  const router = useRouter();
  const bn = locale === "bn";
  const [busy, setBusy] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [challenge, setChallenge] = useState(false);
  const [error, setError] = useState("");

  function destinationFor(role: string): string | null {
    const staff = ["super_admin", "admin", "intake_officer", "case_manager", "compliance_officer", "content_manager", "user_manager", "partner_manager", "finance_manager", "mediator_coordinator"];
    if (staff.includes(role)) return "/" + locale + "/admin/dashboard";
    if (role === "partner_user") return "/" + locale + "/partner";
    const portal = ["client", "bank_representative", "finance_company_representative", "borrower", "authorised_representative", "mediator"];
    return portal.includes(role) ? "/" + locale + "/portal" : null;
  }

  useEffect(() => {
    let active = true;
    apiRequest<{ data: { user: { role: string; mfa_enabled: boolean } } }>("/api/v1/auth/me")
      .then(({ data }) => {
        if (!active) return;
        const destination = destinationFor(data.user.role);
        if (destination) router.replace(data.user.mfa_enabled ? destination : "/" + locale + "/admin/mfa");
      })
      .catch(() => undefined)
      .finally(() => { if (active) setCheckingSession(false); });
    return () => { active = false; };
  }, [locale, router]);

  async function finishLogin() {
    const result = await apiRequest<{ data: { user: { role: string; mfa_enabled: boolean } } }>("/api/v1/auth/me");
    const user = result.data.user;
    const destination = destinationFor(user.role);
    if (!destination) {
      await apiRequest("/api/v1/auth/logout", { method: "POST", csrf: true });
      throw new Error("This account is not authorised for the secure portal.");
    }
    router.replace(user.mfa_enabled ? destination : "/" + locale + "/admin/mfa");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true); setError("");
    const data = Object.fromEntries(new FormData(form).entries());

    try {
      const result = await apiRequest<{ two_factor?: boolean }>("/api/v1/auth/login", {
        method: "POST", body: data, csrf: true, twoFactorChallenge: true,
      });

      if (result.two_factor) {
        setChallenge(true);
      } else {
        await finishLogin();
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  async function submitChallenge(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true); setError("");
    const data = Object.fromEntries(new FormData(form).entries());

    try {
      await apiRequest("/api/v1/auth/two-factor-challenge", {
        method: "POST", body: data, csrf: true,
      });
      await finishLogin();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Verification failed.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="auth-card">
    <span className="section-index">LLCA / AUTHORISED ACCESS</span>
    <h2>{challenge ? (bn ? "দুই-ধাপ যাচাই" : "Two-factor verification") : (bn ? "নিরাপদ অ্যাকাউন্ট লগইন" : "Secure account sign in")}</h2>
    <p>{challenge
      ? (bn ? "আপনার authenticator app-এর code বা একটি recovery code দিন।" : "Enter a code from your authenticator app or one of your recovery codes.")
      : (bn ? "অনুমোদিত কর্মী, অংশীদার ও ক্লায়েন্টদের জন্য নিরাপদ প্রবেশ।" : "Secure access for authorised staff, partners and clients.")}</p>
    <form className="request-form auth-form" onSubmit={challenge ? submitChallenge : submit}>
      {!challenge ? <>
        <label>{bn ? "ইমেইল" : "Email"}<input type="email" name="email" required autoComplete="username" maxLength={190} /></label>
        <label>{bn ? "পাসওয়ার্ড" : "Password"}<input type="password" name="password" required autoComplete="current-password" /></label>
      </> : <>
        <label>{bn ? "Authenticator code" : "Authenticator code"}<input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={10} /></label>
        <label>{bn ? "Recovery code (ঐচ্ছিক)" : "Recovery code (optional)"}<input name="recovery_code" autoComplete="one-time-code" /></label>
      </>}
      <button className="button" type="submit" disabled={busy || checkingSession}>{checkingSession ? (bn ? "সেশন যাচাই হচ্ছে…" : "Checking session…") : busy ? (bn ? "যাচাই হচ্ছে…" : "Verifying…") : (challenge ? (bn ? "যাচাই করুন" : "Verify") : (bn ? "লগইন" : "Sign in"))} ↗</button>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
    <small className="auth-security-note">{bn ? "আপনার access ও কার্যক্রম audit করা হয়।" : "Access is role-restricted and security events are audited."}</small>
  </div>;
}
