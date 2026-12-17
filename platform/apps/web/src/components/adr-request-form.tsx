"use client";

import { FormEvent, useState } from "react";
import type { Locale } from "@/lib/locale";

type Props = { locale: Locale };

export default function AdrRequestForm({ locale }: Props) {
  const bn = locale === "bn";
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setReference("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch("/api/v1/public/adr-requests", {
        method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        const validation = result.errors ? Object.values(result.errors).flat().join(" ") : result.message;
        throw new Error(validation || "Unable to submit the request.");
      }
      setReference(result.data.reference);
      formElement.reset();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Network error. Please try again.");
    } finally { setBusy(false); }
  }

  return <form className="request-form" onSubmit={submit}>
    <div className="form-grid">
      <label>{bn ? "আপনি কে?" : "Applicant type"}<select name="applicant_type" required defaultValue=""><option value="" disabled>{bn ? "নির্বাচন করুন" : "Select"}</option><option value="bank">{bn ? "ব্যাংক" : "Bank"}</option><option value="finance_company">{bn ? "ফাইন্যান্স কোম্পানি" : "Finance company"}</option><option value="borrower">{bn ? "ঋণগ্রহীতা" : "Borrower"}</option><option value="authorised_representative">{bn ? "অনুমোদিত প্রতিনিধি" : "Authorised representative"}</option><option value="other">{bn ? "অন্যান্য" : "Other"}</option></select></label>
      <label>{bn ? "প্রতিষ্ঠানের নাম (যদি থাকে)" : "Organisation (if applicable)"}<input name="organisation" maxLength={190} /></label>
      <label>{bn ? "আপনার নাম" : "Your name"}<input name="applicant_name" required minLength={2} maxLength={160} autoComplete="name" /></label>
      <label>{bn ? "ইমেইল" : "Email"}<input name="email" type="email" required maxLength={190} autoComplete="email" /></label>
      <label>{bn ? "ফোন" : "Phone"}<input name="phone" maxLength={40} autoComplete="tel" /></label>
      <label>{bn ? "বিরোধের ধরন" : "Dispute category"}<select name="dispute_category" required defaultValue="defaulted_loan"><option value="defaulted_loan">{bn ? "খেলাপি ঋণ" : "Defaulted loan"}</option><option value="other">{bn ? "অন্যান্য" : "Other"}</option></select></label>
      <label>{bn ? "বিরোধের অপর পক্ষ (ঐচ্ছিক)" : "Counterparty (optional)"}<input name="counterparty_name" maxLength={190} /></label>
      <label>{bn ? "দাবির পরিমাণের পরিসর (ঐচ্ছিক)" : "Claim amount range (optional)"}<input name="claim_amount_band" maxLength={80} placeholder={bn ? "যেমন: ১–৫ কোটি টাকা" : "e.g. BDT 1–5 crore"} /></label>
    </div>
    <label>{bn ? "বিরোধের সংক্ষিপ্ত বিবরণ" : "Brief dispute summary"}<textarea name="summary" required minLength={30} maxLength={3000} rows={5} placeholder={bn ? "প্রাথমিক তথ্য দিন; গোপন বা অ্যাকাউন্ট-সংক্রান্ত তথ্য দেবেন না।" : "Provide a high-level summary only. Do not include confidential account details."} /></label>
    <div className="form-warning"><strong>{bn ? "গুরুত্বপূর্ণ:" : "Important:"}</strong> {bn ? "এই ফর্মে ঋণ হিসাব নম্বর, জাতীয় পরিচয়পত্র, গোপন ব্যাংক নথি বা সংবেদনশীল ব্যক্তিগত তথ্য দেবেন না।" : "Do not submit loan account numbers, national ID numbers, confidential bank records or sensitive personal data here."}</div>
    <label className="consent-check"><input type="checkbox" name="consent_to_contact" value="1" required /><span>{bn ? "প্রাথমিক যাচাই ও যোগাযোগের জন্য আমার দেওয়া তথ্য ব্যবহারে সম্মতি দিচ্ছি। এটি মধ্যস্থতায় সম্মতি নয়।" : "I consent to use of my information for initial review and contact. This is not consent to commence mediation."}</span></label>
    <div className="communication-opt-in">
      <strong>{bn?"ঐচ্ছিক আপডেট":"Optional service updates"}</strong>
      <label className="consent-check"><input type="checkbox" name="email_updates_consent" value="1"/><span>{bn?"এই mediation request ও সংশ্লিষ্ট সেবা বিষয়ে Email updates পেতে চাই।":"I agree to receive email updates about this mediation request and related services."}</span></label>
      <label className="consent-check"><input type="checkbox" name="sms_updates_consent" value="1"/><span>{bn?"আমার দেওয়া ফোন নম্বরে SMS updates পেতে চাই।":"I agree to receive SMS updates at the phone number provided."}</span></label>
    </div>
    <button className="button" type="submit" disabled={busy}>{busy ? (bn ? "জমা হচ্ছে…" : "Submitting…") : (bn ? "মধ্যস্থতার আবেদন জমা দিন" : "Submit Mediation Request")} ↗</button>
    {error && <p className="form-error" role="alert">{error}</p>}
    {reference && <div className="form-success" role="status"><strong>{bn ? "অনুরোধ গ্রহণ করা হয়েছে" : "Request received"}</strong><span>{bn ? "আপনার রেফারেন্স:" : "Your reference:"} <b>{reference}</b></span><small>{bn ? "এটি প্রাথমিক অনুরোধ; মধ্যস্থতা শুরু হয়েছে এমন নয়।" : "This is an initial request; mediation has not commenced."}</small></div>}
  </form>;
}
