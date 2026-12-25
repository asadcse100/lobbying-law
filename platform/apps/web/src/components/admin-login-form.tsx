"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type LoginAudience = "staff" | "client" | "mediator" | "partner";
type Props = { locale: Locale; audience?: LoginAudience };

const STAFF_ROLES = ["super_admin", "admin", "intake_officer", "case_manager", "compliance_officer", "content_manager", "user_manager", "partner_manager", "finance_manager", "mediator_coordinator"];
const CLIENT_ROLES = ["client", "bank_representative", "finance_company_representative", "borrower", "authorised_representative"];

function audienceForRole(role: string): LoginAudience | null {
  if (STAFF_ROLES.includes(role)) return "staff";
  if (role === "partner_user") return "partner";
  if (role === "mediator") return "mediator";
  if (CLIENT_ROLES.includes(role)) return "client";
  return null;
}

function loginPath(locale: Locale, audience: LoginAudience): string {
  const paths: Record<LoginAudience, string> = {
    staff: "/admin/login",
    client: "/client/login",
    mediator: "/mediator/login",
    partner: "/partner/login",
  };
  return "/" + locale + paths[audience];
}

function destination(locale: Locale, role: string): string | null {
  const audience = audienceForRole(role);
  if (!audience) return null;
  if (audience === "staff") return "/" + locale + "/admin/dashboard";
  if (audience === "partner") return "/" + locale + "/partner";
  return "/" + locale + "/portal";
}

export default function AdminLoginForm({ locale, audience = "staff" }: Props) {
  const router = useRouter();
  const bn = locale === "bn";
  const [busy, setBusy] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [challenge, setChallenge] = useState(false);
  const [error, setError] = useState("");

  const copy = {
    staff: {
      kicker: "LLCA / STAFF ACCESS",
      title: bn ? "কর্মীদের নিরাপদ লগইন" : "Secure staff sign in",
      description: bn ? "অনুমোদিত LLCA কর্মীদের জন্য নিয়ন্ত্রিত প্রবেশাধিকার।" : "Restricted sign-in for authorised LLCA staff.",
      mismatch: bn ? "এই অ্যাকাউন্টটি কর্মীদের লগইন ব্যবহারের জন্য নয়। সঠিক পোর্টালে প্রবেশ করুন।" : "This account does not have staff access. Use the correct portal sign-in.",
    },
    client: {
      kicker: "LLCA / CLIENT ACCESS",
      title: bn ? "ক্লায়েন্ট পোর্টালে লগইন" : "Client portal sign in",
      description: bn ? "ব্যাংক, আর্থিক প্রতিষ্ঠান, ঋণগ্রহীতা ও অনুমোদিত প্রতিনিধিদের জন্য।" : "Secure access for clients, financial institutions, borrowers and authorised representatives.",
      mismatch: bn ? "এটি ক্লায়েন্ট অ্যাকাউন্ট নয়। আপনার নির্ধারিত লগইন পোর্টাল ব্যবহার করুন।" : "This is not a client account. Use the sign-in page assigned to your account.",
    },
    mediator: {
      kicker: "LLCA / MEDIATOR ACCESS",
      title: bn ? "মধ্যস্থতাকারী লগইন" : "Mediator sign in",
      description: bn ? "নিযুক্ত মধ্যস্থতাকারীদের জন্য পৃথক ও নিরাপদ প্রবেশাধিকার।" : "Separate secure access for appointed mediators.",
      mismatch: bn ? "এই অ্যাকাউন্টটি মধ্যস্থতাকারীর নয়। আপনার নির্ধারিত লগইন পোর্টাল ব্যবহার করুন।" : "This is not a mediator account. Use the sign-in page assigned to your account.",
    },
    partner: {
      kicker: "LLCA / PARTNER ACCESS",
      title: bn ? "পার্টনার পোর্টালে লগইন" : "Partner portal sign in",
      description: bn ? "অনুমোদিত অংশীদারদের জন্য নিরাপদ প্রবেশ।" : "Secure access for authorised partners.",
      mismatch: bn ? "এই অ্যাকাউন্টটি পার্টনার অ্যাকাউন্ট নয়। আপনার নির্ধারিত লগইন পোর্টাল ব্যবহার করুন।" : "This is not a partner account. Use the sign-in page assigned to your account.",
    },
  }[audience];

  function destinationForAudience(role: string): string | null {
    if (audienceForRole(role) !== audience) return null;
    return destination(locale, role);
  }

  useEffect(() => {
    let active = true;
    apiRequest<{ data: { user: { role: string; mfa_enabled: boolean } } }>("/api/v1/auth/me")
      .then(({ data }) => {
        if (!active) return;
        const roleAudience = audienceForRole(data.user.role);
        if (roleAudience && roleAudience !== audience) {
          router.replace(loginPath(locale, roleAudience));
          return;
        }
        const target = destinationForAudience(data.user.role);
        if (target) router.replace(data.user.mfa_enabled ? target : "/" + locale + "/admin/mfa");
      })
      .catch(() => undefined)
      .finally(() => { if (active) setCheckingSession(false); });
    return () => { active = false; };
  }, [audience, locale, router]);

  async function finishLogin() {
    const result = await apiRequest<{ data: { user: { role: string; mfa_enabled: boolean } } }>("/api/v1/auth/me");
    const user = result.data.user;
    if (audienceForRole(user.role) !== audience) {
      await apiRequest("/api/v1/auth/logout", { method: "POST", csrf: true });
      throw new Error(copy.mismatch);
    }
    const target = destinationForAudience(user.role);
    if (!target) {
      await apiRequest("/api/v1/auth/logout", { method: "POST", csrf: true });
      throw new Error(copy.mismatch);
    }
    router.replace(user.mfa_enabled ? target : "/" + locale + "/admin/mfa");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const result = await apiRequest<{ two_factor?: boolean }>("/api/v1/auth/login", {
        method: "POST", body: data, csrf: true, twoFactorChallenge: true,
      });
      if (result.two_factor) setChallenge(true);
      else await finishLogin();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  async function submitChallenge(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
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
    <span className="section-index">{challenge ? (bn ? "নিরাপত্তা / দুই-ধাপ যাচাই" : "SECURITY / TWO-FACTOR VERIFICATION") : copy.kicker}</span>
    <h2>{challenge ? (bn ? "দুই-ধাপ যাচাই" : "Two-factor verification") : copy.title}</h2>
    <p>{challenge
      ? (bn ? "আপনার authenticator app-এর code বা একটি recovery code দিন।" : "Enter a code from your authenticator app or one of your recovery codes.")
      : copy.description}</p>
    <form className={`request-form auth-form${audience === "client" ? " auth-form-client" : ""}`} onSubmit={challenge ? submitChallenge : submit}>
      {!challenge ? <>
        <label>{bn ? "ইমেইল" : "Email"}<input type="email" name="email" required autoComplete="username" maxLength={190} /></label>
        <label>{bn ? "পাসওয়ার্ড" : "Password"}<input type="password" name="password" required autoComplete="current-password" /></label>
      </> : <>
        <label>Authenticator code<input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={10} /></label>
        <label>{bn ? "Recovery code (ঐচ্ছিক)" : "Recovery code (optional)"}<input name="recovery_code" autoComplete="one-time-code" /></label>
      </>}
      <button className="button" type="submit" disabled={busy || checkingSession}>{checkingSession ? (bn ? "সেশন যাচাই হচ্ছে…" : "Checking session…") : busy ? (bn ? "যাচাই হচ্ছে…" : "Verifying…") : (challenge ? (bn ? "যাচাই করুন" : "Verify") : (bn ? "লগইন" : "Sign in"))} ↗</button>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
    <small className="auth-security-note">{bn ? "আপনার প্রবেশাধিকার ও নিরাপত্তা কার্যক্রম audit করা হয়।" : "Access is role-restricted and security events are audited."}</small>
  </div>;
}
