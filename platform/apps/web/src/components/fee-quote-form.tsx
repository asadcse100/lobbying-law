"use client";

import { FormEvent, useState } from "react";
import type { Locale } from "@/lib/locale";

export default function FeeQuoteForm({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setReference(""); setError("");
    const formElement = event.currentTarget;
    const payload = Object.fromEntries(new FormData(formElement).entries());
    try {
      const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
      const response = await fetch(base + "/api/v1/public/fee-quote-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        const details = result.errors ? Object.values(result.errors).flat().join(" ") : result.message;
        throw new Error(details || "Unable to submit.");
      }
      setReference(result.data.reference);
      formElement.reset();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Network error. Please try again.");
    } finally { setBusy(false); }
  }

  return <form className="request-form" onSubmit={submit}>
    <div className="form-grid">
      <label>{bn ? "নাম" : "Name"}<input name="name" required minLength={2} maxLength={160} autoComplete="name" /></label>
      <label>{bn ? "ইমেইল" : "Email"}<input name="email" type="email" required maxLength={190} autoComplete="email" /></label>
      <label>{bn ? "ফোন" : "Phone"}<input name="phone" maxLength={40} autoComplete="tel" /></label>
      <label>{bn ? "প্রতিষ্ঠান" : "Organisation"}<input name="organisation" maxLength={190} /></label>
      <label>{bn ? "বিরোধের ধরন" : "Dispute type"}
        <select name="dispute_type" defaultValue="bank_recovery">
          <option value="bank_recovery">{bn ? "ব্যাংক ঋণ পুনরুদ্ধার" : "Bank recovery"}</option>
          <option value="commercial">{bn ? "বাণিজ্যিক" : "Commercial"}</option>
          <option value="contractual">{bn ? "চুক্তিগত" : "Contractual"}</option>
          <option value="other">{bn ? "অন্যান্য" : "Other"}</option>
        </select>
      </label>
      <label>{bn ? "দাবির পরিমাণের পরিসর" : "Claim amount range"}<input name="claim_amount_range" maxLength={80} /></label>
    </div>
    <label>{bn ? "সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)" : "Brief details (optional)"}<textarea name="details" rows={4} maxLength={3000} /></label>
    <div className="form-warning">{bn ? "এই ফর্মে কোনো ব্যাংক হিসাব নম্বর, NID বা গোপন নথি দেবেন না।" : "Do not include bank account numbers, national ID numbers or confidential documents."}</div>
    <button className="button" type="submit" disabled={busy}>{busy ? (bn ? "জমা হচ্ছে…" : "Submitting…") : (bn ? "কোটেশন অনুরোধ জমা দিন" : "Submit quote request")} ↗</button>
    {error && <p className="form-error" role="alert">{error}</p>}
    {reference && <div className="form-success" role="status"><strong>{bn ? "অনুরোধ গ্রহণ করা হয়েছে" : "Request received"}</strong><span>{bn ? "রেফারেন্স:" : "Reference:"} <b>{reference}</b></span></div>}
  </form>;
}
