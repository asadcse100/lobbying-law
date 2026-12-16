import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import FeeQuoteForm from "@/components/fee-quote-form";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function FeeQuotePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero">
      <span className="section-index">LLCA / FEES & QUOTATION</span>
      <h1>{bn ? "ফি কোটেশন অনুরোধ" : "Request a fee quotation"}</h1>
      <p>{bn ? "বিরোধের প্রাথমিক তথ্য দিন। অনুমোদিত ফি-সূচি ও কেসের বিবরণ পর্যালোচনা করে টিম যোগাযোগ করবে।" : "Share basic details about the matter. The team will review the approved fee schedule and case information before responding."}</p>
    </section>
    <section className="section-block form-section">
      <div className="form-intro"><span className="section-index">01 / QUOTATION INTAKE</span><h2>{bn ? "আপনার প্রয়োজন" : "Your requirements"}</h2><p>{bn ? "এই ফর্মে কোনো ফি নির্ধারিত বা নিশ্চিত হয় না। লিখিত quotation না পাওয়া পর্যন্ত কোনো মূল্য অনুমান করবেন না।" : "This form does not set or confirm any fee. Do not assume a price until you receive a written quotation."}</p></div>
      <FeeQuoteForm locale={locale} />
    </section>
  </div>;
}
