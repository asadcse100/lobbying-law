import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export default async function PaymentResultPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ status?: string; invoice?: string; payment?: string }> }) {
 const [{locale},{status,invoice,payment}] = await Promise.all([params,searchParams]);
 if (!isLocale(locale)) notFound();
 const bn = locale === "bn";
 const verified = status === "paid";
 const review = status === "review";
 const title = verified ? (bn ? "পেমেন্ট সম্পন্ন" : "Payment verified") : review ? (bn ? "পেমেন্ট যাচাইাধীন" : "Payment under review") : (bn ? "পেমেন্ট সম্পন্ন হয়নি" : "Payment not completed");
 const description = verified ? (bn ? "আপনার পেমেন্ট সার্ভার থেকে যাচাই হয়েছে। Invoice paid হিসেবে চিহ্নিত করা হয়েছে।" : "Your payment has been verified by the payment provider. The invoice has been marked as paid.") : review ? (bn ? "পেমেন্ট পাওয়া গেছে, তবে অতিরিক্ত ঝুঁকি যাচাই প্রয়োজন। আমাদের Finance team বিষয়টি পর্যালোচনা করবে।" : "The provider reported a payment requiring additional risk review. Our finance team will review it.") : (bn ? "Invoice এখনো paid হিসেবে নিশ্চিত হয়নি। প্রয়োজনে আবার চেষ্টা করুন বা অফিসে যোগাযোগ করুন।" : "The invoice has not been confirmed as paid. You may retry or contact the office.");
 return <div className="inner-page"><section className="inner-hero"><span className="section-index">PAYMENT / RESULT</span><h1>{title}</h1><p>{description}</p></section><section className="section-block"><div className="panel-notice"><h2>{bn ? "লেনদেনের তথ্য" : "Transaction details"}</h2><p>Invoice: <strong>{invoice || "—"}</strong></p><p>Payment reference: <strong>{payment || "—"}</strong></p><p>{bn ? "রেকর্ড সংরক্ষণ করুন।" : "Keep these references for your records."}</p><Link className="button" href={"/"+locale+"/payments"}>{bn ? "পেমেন্ট পেজে ফিরুন" : "Return to payments"}</Link></div></section></div>;
}
