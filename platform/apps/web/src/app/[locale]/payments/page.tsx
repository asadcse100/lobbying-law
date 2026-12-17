import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import InvoicePaymentForm from "@/components/invoice-payment-form";
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export default async function PaymentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">CLIENT SERVICES / PAYMENTS</span><h1>{bn ? "নিরাপদ ফি পেমেন্ট" : "Secure fee payment"}</h1><p>{bn ? "কোম্পানি থেকে পাওয়া Fee Invoice Reference দিয়ে আপনার নির্ধারিত ফি পরিশোধ করুন।" : "Pay an issued service fee using the invoice reference provided by our office."}</p></section>
    <section className="section-block form-section"><div className="form-intro"><span className="section-index">01 / INVOICE CHECKOUT</span><h2>{bn ? "Invoice Reference দিন" : "Enter your invoice reference"}</h2><p>{bn ? "পেমেন্ট কেবল Admin-issued open invoice-এর বিপরীতে নেওয়া হবে। Payment provider-এর server-side confirmation না পাওয়া পর্যন্ত invoice paid হবে না।" : "Payments are accepted only against open, admin-issued invoices. An invoice is marked paid only after server-side verification by the selected provider."}</p></div><InvoicePaymentForm locale={locale} /></section>
  </div>;
}
