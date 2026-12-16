"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

export default function AdminMfaSetup({ locale }: { locale: Locale }) {
  const router = useRouter();
  const bn = locale === "bn";
  const [qr, setQr] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [confirmedPassword, setConfirmedPassword] = useState(false);
  const [workspace, setWorkspace] = useState<"admin" | "partner" | "portal">("admin");

  useEffect(() => {
    let active = true;
    apiRequest<{ data: { user: { mfa_enabled: boolean; role: string } } }>("/api/v1/auth/me")
      .then(({ data }) => {
        if (!active) return;
        const staffRoles = ["super_admin", "admin", "intake_officer", "case_manager", "compliance_officer", "content_manager", "user_manager", "partner_manager", "finance_manager", "mediator_coordinator"];
        const partnerRoles = ["partner_user"];
        const portalRoles = ["client", "bank_representative", "finance_company_representative", "borrower", "authorised_representative", "mediator"];
        if (!staffRoles.includes(data.user.role) && !portalRoles.includes(data.user.role) && !partnerRoles.includes(data.user.role)) {
          router.replace("/" + locale + "/admin/login");
          return;
        }
        const destination = staffRoles.includes(data.user.role) ? "admin" : partnerRoles.includes(data.user.role) ? "partner" : "portal";
        setWorkspace(destination);
        if (data.user.mfa_enabled) {
          router.replace("/" + locale + (destination === "admin" ? "/admin/dashboard" : destination === "partner" ? "/partner" : "/portal"));
          return;
        }
        setReady(true);
      })
      .catch(() => router.replace("/" + locale + "/admin/login"));
    return () => { active = false; };
  }, [locale, router]);

  async function confirmPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    setBusy(true); setError("");
    try {
      await apiRequest("/api/v1/auth/user/confirm-password", {
        method: "POST",
        body: { password },
        csrf: true,
      });
      setConfirmedPassword(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Password confirmation failed.");
    } finally {
      setBusy(false);
    }
  }

  async function begin() {
    setBusy(true); setError("");
    try {
      await apiRequest("/api/v1/auth/user/two-factor-authentication", {
        method: "POST", csrf: true,
      });
      const [qrResult, codesResult] = await Promise.all([
        apiRequest<{ svg: string }>("/api/v1/auth/user/two-factor-qr-code"),
        apiRequest<string[]>("/api/v1/auth/user/two-factor-recovery-codes"),
      ]);
      setQr(qrResult.svg);
      setRecoveryCodes(codesResult);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to start MFA setup.");
    } finally {
      setBusy(false);
    }
  }

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError("");
    const code = new FormData(event.currentTarget).get("code");
    try {
      await apiRequest("/api/v1/auth/user/confirmed-two-factor-authentication", {
        method: "POST", body: { code }, csrf: true,
      });
      router.push("/" + locale + (workspace === "admin" ? "/admin/dashboard" : workspace === "partner" ? "/partner" : "/portal"));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The code could not be verified.");
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return <div className="auth-card"><p>{bn ? "অ্যাকাউন্ট যাচাই হচ্ছে…" : "Checking account…"}</p></div>;

  return <div className="auth-card auth-setup">
    <span className="section-index">SECURITY / MFA ENROLMENT</span>
    <h2>{bn ? "দুই-ধাপ নিরাপত্তা সক্রিয় করুন" : "Enable two-factor authentication"}</h2>
    <p>{bn ? "প্রশাসনিক ও কেস-সংক্রান্ত তথ্য দেখার আগে authenticator app বাধ্যতামূলক।" : "An authenticator app is required before administrative or case data can be accessed."}</p>
    {!confirmedPassword ? (
      <form className="request-form auth-form" onSubmit={confirmPassword}>
        <label>{bn ? "আপনার বর্তমান পাসওয়ার্ড" : "Confirm your current password"}<input name="password" type="password" required autoComplete="current-password" /></label>
        <button className="button" type="submit" disabled={busy}>{busy ? (bn ? "যাচাই হচ্ছে…" : "Confirming…") : (bn ? "পাসওয়ার্ড নিশ্চিত করুন" : "Confirm password")} ↗</button>
      </form>
    ) : !qr ? (
      <button type="button" className="button" disabled={busy} onClick={begin}>{busy ? (bn ? "প্রস্তুত হচ্ছে…" : "Preparing…") : (bn ? "MFA সেটআপ শুরু করুন" : "Begin MFA setup")} ↗</button>
    ) : <>
      <div className="mfa-qr"><Image src={"data:image/svg+xml;charset=utf-8," + encodeURIComponent(qr)} alt="Authenticator setup QR code" width={192} height={192} unoptimized /></div>
      <div className="form-warning">{bn ? "Recovery codes নিরাপদ স্থানে সংরক্ষণ করুন। এগুলো অন্য কাউকে দেবেন না।" : "Store these recovery codes in a secure place. Do not share them."}</div>
      <div className="recovery-codes">{recoveryCodes.map((item) => <code key={item}>{item}</code>)}</div>
      <form className="request-form auth-form" onSubmit={confirm}>
        <label>{bn ? "Authenticator থেকে ৬ সংখ্যার code" : "6-digit authenticator code"}<input name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={8} /></label>
        <button className="button" type="submit" disabled={busy}>{busy ? (bn ? "যাচাই হচ্ছে…" : "Verifying…") : (bn ? "MFA নিশ্চিত করুন" : "Confirm MFA")} ↗</button>
      </form>
    </>}
    {error && <p className="form-error" role="alert">{error}</p>}
  </div>;
}
