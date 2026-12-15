import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import EnquiryForm from "@/components/enquiry-form";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">LOBBYING AND THE LAW / CONTACT</span><h1>{bn ? "যোগাযোগ করুন" : "Contact our team"}</h1><p>{bn ? "আপনার বিষয়টি জানান। সাধারণ enquiry, ADR request ও fee quotation-এর জন্য আলাদা ফর্ম ব্যবহার করুন।" : "Tell us what you need. Use the dedicated forms for a general enquiry, ADR request or fee quotation."}</p></section>
    <section className="section-block form-section"><div className="form-intro"><span className="section-index">01 / GENERAL ENQUIRY</span><h2>{bn ? "একটি কথোপকথন শুরু করুন" : "Start a conversation"}</h2><p>info@lobbyingandlaw.com<br />+880 9699 800 155</p><p>{bn ? "ADR আবেদন করতে Apply for ADR ব্যবহার করুন; এই ফর্মে গোপন কেস নথি দেবেন না।" : "Use Apply for ADR for a mediation enquiry. Do not send confidential case files through this general form."}</p></div><EnquiryForm locale={locale} /></section>
  </div>;
}
