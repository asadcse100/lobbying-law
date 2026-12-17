"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Provider = { provider: string; label: string; mode: "sandbox" | "live" };

export default function InvoicePaymentForm({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [invoiceReference, setInvoiceReference] = useState("");
  const [providers, setProviders] = useState<Provider[]>([]);
  const [provider, setProvider] = useState("");
  const [providersLoading, setProvidersLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest<{ data: { providers: Provider[] } }>("/api/v1/public/payments/providers")
      .then((result) => {
        if (!active) return;
        setProviders(result.data.providers);
        setProvider(result.data.providers[0]?.provider ?? "");
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Payment methods could not be loaded.");
      })
      .finally(() => {
        if (active) setProvidersLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/v1/public/payments/checkout", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ invoice_reference: invoiceReference.trim().toUpperCase(), provider, locale }),
      });
      const result = await response.json();
      if (!response.ok) {
        const validation = result.errors ? Object.values(result.errors).flat().join(" ") : result.message;
        throw new Error(validation || "Unable to start payment.");
      }
      const redirectUrl = result.data?.redirect_url;
      if (typeof redirectUrl !== "string" || !redirectUrl.startsWith("https://")) {
        throw new Error("Payment provider returned an invalid checkout URL.");
      }
      window.location.assign(redirectUrl);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Payment request failed.");
      setBusy(false);
    }
  }

  return <form className="request-form invoice-payment-form" onSubmit={submit}>
    <label>{bn ? "Invoice Reference" : "Invoice reference"}
      <input required maxLength={32} value={invoiceReference} onChange={(e) => setInvoiceReference(e.target.value.toUpperCase())} placeholder="FEE-2026-XXXXXXXX" />
    </label>
    <label>{bn ? "Payment Gateway" : "Payment method"}
      <select value={provider} onChange={(e) => setProvider(e.target.value)} disabled={providersLoading || providers.length === 0}>
        {providersLoading && <option value="">{bn ? "লোড হচ্ছে…" : "Loading payment methods…"}</option>}
        {!providersLoading && providers.length === 0 && <option value="">{bn ? "এই মুহূর্তে পেমেন্ট চালু নেই" : "No payment methods currently available"}</option>}
        {providers.map((item) => <option key={item.provider} value={item.provider}>{item.label} · {item.mode === "live" ? "Live" : "Sandbox"}</option>)}
      </select>
    </label>
    <p className="admin-management-note">
      {bn
        ? "এখানে শুধু Admin Panel থেকে সক্রিয় করা এবং প্রয়োজনীয় API credential সম্পূর্ণ থাকা gateway দেখানো হবে।"
        : "Only gateways enabled in the Admin Panel with complete API credentials are shown here."}
    </p>
    <button className="button" type="submit" disabled={busy || providersLoading || providers.length === 0}>
      {busy ? (bn ? "সংযোগ হচ্ছে…" : "Connecting…") : (bn ? "নিরাপদ পেমেন্টে যান" : "Continue to secure payment")} ↗
    </button>
    {error && <p className="form-error" role="alert">{error}</p>}
  </form>;
}
