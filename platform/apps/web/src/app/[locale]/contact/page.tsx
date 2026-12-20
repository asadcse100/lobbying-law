import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import EnquiryForm from "@/components/enquiry-form";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">LOBBYING AND THE LAW / CONTACT</span><h1>{bn ? "যোগাযোগ করুন" : "Contact our team"}</h1><p>{bn ? "আপনার বিষয়টি জানান। সাধারণ enquiry, mediation request ও fee quotation-এর জন্য পৃথক ফর্ম ব্যবহার করুন।" : "Tell us what you need. Use the dedicated forms for a general enquiry, mediation request or fee quotation."}</p></section>
    <section className="section-block contact-layout">
      <div className="contact-details">
        <span className="section-index">01 / DHAKA OFFICE</span><h2>{bn ? "আমাদের সঙ্গে কথা বলুন" : "Speak with our team"}</h2>
        <p>Lobbying and The Law (Bangladesh) Company Limited</p>
        <span className="contact-address-label">{bn ? "কর্পোরেট অফিস" : "Corporate office"}</span>
        <address>Level-02, 60, Kazi Nazrul Islam Avenue,<br />Tejgaon, Dhaka – 1215,<br />Bangladesh</address>
        <span className="contact-address-label">{bn ? "নিবন্ধিত ঠিকানা" : "Registered address"}</span>
        <address>39 Poshchim Tejturi Bazar,<br />Farmgate, Dhaka – 1215,<br />Bangladesh</address>
        <a href="mailto:info@lobbyingandlaw.com">info@lobbyingandlaw.com</a>
        <a href="tel:+8809699800155">+880 9699 800 155</a>
        <a href="https://wa.me/8809699800155" target="_blank" rel="noreferrer">WhatsApp ↗</a>
        <p className="contact-warning">{bn ? "গোপন মধ্যস্থতা-সংক্রান্ত নথি বা ব্যাংক অ্যাকাউন্টের তথ্য সাধারণ enquiry form, email বা WhatsApp-এ পাঠাবেন না।" : "Do not send confidential ADR documents or bank account information through the general enquiry form, email or WhatsApp."}</p>
      </div>
      <div className="contact-form-wrap"><div className="form-intro"><span className="section-index">02 / GENERAL ENQUIRY</span><h2>{bn ? "একটি কথোপকথন শুরু করুন" : "Start a conversation"}</h2><p>{bn ? "মধ্যস্থতার আবেদন করতে Apply for Mediation ব্যবহার করুন; fee quote-এর জন্য Fee Quotation পৃষ্ঠা ব্যবহার করুন।" : "Use Apply for Mediation for a mediation request and Fee Quotation for pricing enquiries."}</p></div><EnquiryForm locale={locale} /></div>
    </section>
  </div>;
}
