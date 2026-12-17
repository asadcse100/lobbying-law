"use client";

import { useState, type FormEvent } from "react";
import type { Locale } from "@/lib/locale";

export default function InvoicePaymentForm({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [invoiceReference, setInvoiceReference] = useState("");
  const [provider, setProvider] = useState("bkash");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/v1/public/payments/checkout", {
        method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ invoice_reference: invoiceReference.trim().toUpperCase(), provider, locale }),
      });
      const result = await response.json();
      if (!response.ok) {
        const validation = result.errors ? Object.values(result.errors).flat().join(" ") : result.message;
        throw new Error(validation || "Unable to start payment.");
      }
      const redirectUrl = result.data?.redirect_url;
      if (typeof redirectUrl !== "string" || !redirectUrl.startsWith("https://")) throw new Error("Payment provider returned an invalid checkout URL.");
      window.location.assign(redirectUrl);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Payment request failed.");
      setBusy(false);
    }
  }

  return <form className="request-form invoice-payment-form" onSubmit={submit}>
    <label>{bn ? "Invoice Reference" : "Invoice reference"}<input required maxLength={32} value={invoiceReference} onChange={(e) => setInvoiceReference(e.target.value.toUpperCase())} placeholder="FEE-2026-XXXXXXXX" /></label>
    <label>{bn ? "Payment Gateway" : "Payment method"}<select value={provider} onChange={(e) => setProvider(e.target.value)}><option value="bkash">bKash</option><option value="sslcommerz">SSLCOMMERZ</option><option value="aamarpay">aamarPay</option></select></label>
    <p className="admin-management-note">{bn ? "পেমেন্টের পরিমাণ Invoice থেকে সার্ভারে যাচাই করা হবে। এখানে কোনো amount input নেই।" : "The payable amount is loaded from the server-issued invoice. It cannot be changed in this form."}</p>
    <button className="button" type="submit" disabled={busy}>{busy ? (bn ? "সংযোগ হচ্ছে…" : "Connecting…") : (bn ? "নিরাপদ পেমেন্টে যান" : "Continue to secure payment")} ↗</button>
    {error && <p className="form-error" role="alert">{error}</p>}
  </form>;
}
