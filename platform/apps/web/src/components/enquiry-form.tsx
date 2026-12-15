"use client";

import { FormEvent, useState } from "react";
import type { Locale } from "@/lib/locale";

export default function EnquiryForm({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true); setReference(""); setError("");
    const payload = Object.fromEntries(new FormData(formElement).entries());
    try {
      const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
      const response = await fetch(base + "/api/v1/public/enquiries", {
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
      <label>{bn ? "ইমেইল" : "Email"}<input name="email" required type="email" maxLength={190} autoComplete="email" /></label>
      <label>{bn ? "ফোন" : "Phone"}<input name="phone" maxLength={40} autoComplete="tel" /></label>
      <label>{bn ? "প্রতিষ্ঠান" : "Organisation"}<input name="organisation" maxLength={190} /></label>
    </div>
    <label>{bn ? "বিষয়" : "Subject"}<input name="subject" maxLength={190} /></label>
    <label>{bn ? "আপনার বার্তা" : "Your message"}<textarea name="message" required minLength={10} maxLength={5000} rows={5} /></label>
    <button className="button" type="submit" disabled={busy}>{busy ? (bn ? "জমা হচ্ছে…" : "Submitting…") : (bn ? "বার্তা জমা দিন" : "Send enquiry")} ↗</button>
    {error && <p className="form-error" role="alert">{error}</p>}
    {reference && <div className="form-success" role="status"><strong>{bn ? "বার্তা গ্রহণ করা হয়েছে" : "Enquiry received"}</strong><span>{bn ? "রেফারেন্স:" : "Reference:"} <b>{reference}</b></span></div>}
  </form>;
}
