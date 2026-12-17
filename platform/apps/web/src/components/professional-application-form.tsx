"use client";

import { useState, type FormEvent } from "react";
import type { Locale } from "@/lib/locale";

type ApplicationType = "partner" | "mediator" | "advisor" | "ma_capital_advisor";

export default function ProfessionalApplicationForm({
  locale,
  applicationType,
}: {
  locale: Locale;
  applicationType: ApplicationType;
}) {
  const bn = locale === "bn";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setReference("");
    const formElement = event.currentTarget;
    const values = Object.fromEntries(new FormData(formElement).entries());
    const payload = { ...values, application_type: applicationType, consent_to_contact: values.consent_to_contact === "1" };
    try {
      const response = await fetch("/api/v1/public/professional-applications", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        const validation = result.errors ? Object.values(result.errors).flat().join(" ") : result.message;
        throw new Error(validation || "Unable to submit the application.");
      }
      setReference(result.data.reference);
      formElement.reset();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Network error. Please try again.");
    } finally { setBusy(false); }
  }

  const typeLabel = applicationType === "partner" ? (bn ? "পার্টনার" : "Partner")
    : applicationType === "mediator" ? (bn ? "মধ্যস্থতাকারী" : "Mediator")
    : applicationType === "advisor" ? (bn ? "উপদেষ্টা" : "Advisor")
    : "M&A and Capital Advisor";

  return <form className="request-form professional-application-form" onSubmit={submit}>
    <div className="form-grid">
      <label>{bn ? "পূর্ণ নাম" : "Full name"}<input name="name" required minLength={2} maxLength={160} autoComplete="name" /></label>
      <label>{bn ? "প্রতিষ্ঠান" : "Organisation"}<input name="organisation" maxLength={190} autoComplete="organization" /></label>
      <label>{bn ? "ইমেইল" : "Email"}<input name="email" type="email" required maxLength={190} autoComplete="email" /></label>
      <label>{bn ? "ফোন" : "Phone"}<input name="phone" maxLength={40} autoComplete="tel" /></label>
      <label>{bn ? "পেশাগত পদবি" : "Professional title"}<input name="professional_title" maxLength={190} /></label>
      <label>{bn ? "অভিজ্ঞতা (বছর)" : "Years of experience"}<input name="years_experience" type="number" min="0" max="70" /></label>
    </div>
    <label>{bn ? "বিশেষ দক্ষতা / ক্ষেত্র" : "Expertise / areas of practice"}<input name="expertise" maxLength={1200} placeholder={bn ? "প্রাসঙ্গিক ক্ষেত্রগুলো উল্লেখ করুন" : "List relevant sectors, disciplines or areas of practice"} /></label>
    <label>{bn ? "আবেদনের বিবরণ" : "Application statement"}<textarea name="message" required minLength={30} maxLength={5000} rows={5} placeholder={bn ? "আপনার অভিজ্ঞতা, আগ্রহ ও সম্ভাব্য অবদানের বিবরণ লিখুন।" : "Describe your experience, interest and potential contribution."} /></label>
    <label className="honeypot-field" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    <label className="consent-check"><input type="checkbox" name="consent_to_contact" value="1" required /><span>{bn ? "আবেদন পর্যালোচনা ও যোগাযোগের জন্য আমার তথ্য ব্যবহারে সম্মতি দিচ্ছি।" : "I consent to the use of my information for application review and contact."}</span></label>
    <div className="communication-opt-in">
      <strong>{bn?"ঐচ্ছিক আপডেট":"Optional service updates"}</strong>
      <label className="consent-check"><input type="checkbox" name="email_updates_consent" value="1"/><span>{bn?"আমার application ও সংশ্লিষ্ট সেবা বিষয়ে Email updates পেতে চাই।":"I agree to receive email updates about my application and related services."}</span></label>
      <label className="consent-check"><input type="checkbox" name="sms_updates_consent" value="1"/><span>{bn?"আমার দেওয়া ফোন নম্বরে SMS updates পেতে চাই।":"I agree to receive SMS updates at the phone number provided."}</span></label>
    </div>
    <button className="button" type="submit" disabled={busy}>{busy ? (bn ? "জমা হচ্ছে…" : "Submitting…") : (bn ? "আবেদন জমা দিন" : "Submit application")} ↗</button>
    {error && <p className="form-error" role="alert">{error}</p>}
    {reference && <div className="form-success" role="status"><strong>{bn ? "আবেদন গ্রহণ করা হয়েছে" : "Application received"}</strong><span>{bn ? "আপনার রেফারেন্স নম্বর:" : "Your reference number:"} <b>{reference}</b></span><small>{bn ? "এই নম্বরটি সংরক্ষণ করুন। Admin team আবেদনটি পর্যালোচনা করবে।" : "Please keep this reference. The administration team will review your application."}</small></div>}
    <p className="application-form-caption">{typeLabel} · {bn ? "প্রাথমিক আবেদন" : "Initial application"}</p>
  </form>;
}
