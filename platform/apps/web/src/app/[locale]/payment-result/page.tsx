import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PaymentResultView from "@/components/payment-result-view";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function PaymentResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ payment?: string }>;
}) {
  const [{ locale }, { payment }] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();

  return <div className="inner-page">
    <section className="inner-hero">
      <span className="section-index">PAYMENT / RESULT</span>
      <h1>{locale === "bn" ? "পেমেন্টের অবস্থা" : "Payment status"}</h1>
      <p>{locale === "bn" ? "পেমেন্ট গেটওয়ে থেকে পাওয়া তথ্য সার্ভারে যাচাই করে এখানে দেখানো হয়।" : "The payment status below is retrieved from the server-side transaction record, not from the return URL."}</p>
    </section>
    <section className="section-block">
      <PaymentResultView locale={locale} paymentReference={payment ?? ""} />
    </section>
  </div>;
}
