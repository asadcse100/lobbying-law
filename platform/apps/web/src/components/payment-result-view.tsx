"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type PaymentStatus = {
  payment_reference: string;
  invoice_reference: string;
  payment_status: "pending" | "paid" | "failed" | "review";
  invoice_status: "open" | "paid" | "cancelled" | "expired";
  provider: string;
  amount: string;
  currency: string;
  verified_at: string | null;
};

export default function PaymentResultView({
  locale,
  paymentReference,
}: {
  locale: Locale;
  paymentReference: string;
}) {
  const bn = locale === "bn";
  const [payment, setPayment] = useState<PaymentStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const retrieve = useCallback(async (): Promise<PaymentStatus> => {
    if (!paymentReference) throw new Error(bn ? "পেমেন্ট রেফারেন্স পাওয়া যায়নি।" : "Payment reference is missing.");
    const result = await apiRequest<{ data: PaymentStatus }>(
      "/api/v1/public/payments/" + encodeURIComponent(paymentReference),
    );
    return result.data;
  }, [bn, paymentReference]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setPayment(await retrieve());
    } catch (caught) {
      setPayment(null);
      setError(caught instanceof Error ? caught.message : (bn ? "পেমেন্টের অবস্থা পাওয়া যায়নি।" : "Payment status could not be retrieved."));
    } finally {
      setLoading(false);
    }
  }, [bn, retrieve]);

  useEffect(() => {
    let active = true;
    retrieve()
      .then((result) => { if (active) setPayment(result); })
      .catch((caught: unknown) => {
        if (active) {
          setPayment(null);
          setError(caught instanceof Error ? caught.message : (bn ? "পেমেন্টের অবস্থা পাওয়া যায়নি।" : "Payment status could not be retrieved."));
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [bn, retrieve]);

  const paid = payment?.payment_status === "paid" && payment.invoice_status === "paid";
  const review = payment?.payment_status === "review";
  const pending = payment?.payment_status === "pending";
  const title = paid
    ? (bn ? "পেমেন্ট সফলভাবে যাচাই হয়েছে" : "Payment verified")
    : review
      ? (bn ? "পেমেন্ট পর্যালোচনাধীন" : "Payment under review")
      : pending
        ? (bn ? "পেমেন্ট নিশ্চিত হওয়ার অপেক্ষায়" : "Payment confirmation pending")
        : (bn ? "পেমেন্ট সম্পন্ন হয়নি" : "Payment not completed");
  const description = paid
    ? (bn ? "গেটওয়ের সার্ভার-যাচাইকৃত তথ্যের ভিত্তিতে ইনভয়েস paid হিসেবে চিহ্নিত হয়েছে।" : "The gateway's server-verified response confirms this invoice as paid.")
    : review
      ? (bn ? "লেনদেনটি অতিরিক্ত যাচাইয়ের জন্য Finance team-এর পর্যালোচনায় রয়েছে।" : "This transaction requires additional review by the finance team.")
      : pending
        ? (bn ? "গেটওয়ের চূড়ান্ত নিশ্চয়তা এখনো পাওয়া যায়নি। কিছুক্ষণ পর Refresh করুন।" : "The gateway's final confirmation has not been received yet. Refresh this status shortly.")
        : (bn ? "লেনদেনটি paid হিসেবে নিশ্চিত হয়নি। প্রয়োজন হলে ইনভয়েস রেফারেন্সসহ অফিসে যোগাযোগ করুন।" : "The transaction has not been confirmed as paid. Contact the office with the invoice reference if you need assistance.");

  return <div className="payment-result-panel">
    {loading && <p role="status">{bn ? "সার্ভার থেকে পেমেন্ট যাচাই হচ্ছে…" : "Checking payment against the server record…"}</p>}
    {!loading && error && <div className="form-error" role="alert">{error}</div>}
    {!loading && payment && <>
      <span className={"payment-result-state" + (paid ? " is-paid" : review ? " is-review" : "")}>{paid ? "✓" : review ? "!" : pending ? "…" : "×"}</span>
      <h2>{title}</h2>
      <p>{description}</p>
      <dl className="payment-result-details">
        <div><dt>{bn ? "ইনভয়েস রেফারেন্স" : "Invoice reference"}</dt><dd>{payment.invoice_reference}</dd></div>
        <div><dt>{bn ? "পেমেন্ট রেফারেন্স" : "Payment reference"}</dt><dd>{payment.payment_reference}</dd></div>
        <div><dt>{bn ? "পরিমাণ" : "Amount"}</dt><dd>{payment.currency} {Number(payment.amount).toLocaleString(bn ? "bn-BD" : "en-BD", { minimumFractionDigits: 2 })}</dd></div>
        <div><dt>{bn ? "পেমেন্ট পদ্ধতি" : "Payment method"}</dt><dd>{payment.provider.toUpperCase()}</dd></div>
        <div><dt>{bn ? "অবস্থা" : "Payment state"}</dt><dd>{payment.payment_status.replaceAll("_", " ").toUpperCase()}</dd></div>
      </dl>
      {payment.verified_at && <small>{bn ? "যাচাইয়ের সময়: " : "Verified at: "}{new Date(payment.verified_at).toLocaleString(bn ? "bn-BD" : "en-GB")}</small>}
    </>}
    <div className="payment-result-actions">
      <button type="button" className="button button-outline" onClick={() => void load()} disabled={loading}>{bn ? "আবার যাচাই করুন" : "Refresh status"}</button>
      <Link className="text-link" href={"/" + locale + "/payments"}>{bn ? "পেমেন্ট পেজে ফিরুন" : "Return to payments"} ↗</Link>
    </div>
  </div>;
}
