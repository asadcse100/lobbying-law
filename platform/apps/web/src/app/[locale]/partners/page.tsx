import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import ProfessionalApplicationForm from "@/components/professional-application-form";
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export default async function PartnersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">THE COMPANY / PARTNERS</span><h1>{bn ? "অংশীদার ও সহযোগিতা" : "Partners and collaborations"}</h1><p>{bn ? "প্রাতিষ্ঠানিক সহযোগিতা, প্রকল্পভিত্তিক অংশীদারিত্ব ও professional networks।" : "Institutional collaborations, project partnerships and professional networks."}</p></section>
    <section className="section-block"><div className="panel-notice"><span className="section-index">PUBLICATION STANDARD</span><h2>{bn ? "যাচাইকৃত অনুমতি ছাড়া কোনো logo বা partner name প্রকাশ করা হবে না" : "Partner names and logos require verified publication approval"}</h2><p>{bn ? "লিখিত অনুমতি, collaboration status এবং ব্যবহারের সঠিক পরিধি নিশ্চিত করার পর partner profile প্রকাশ করা হবে।" : "Partner profiles are published only after written permission, collaboration status and permitted scope of use are verified."}</p></div></section>
    <section className="section-block form-section"><div className="form-intro"><span className="section-index">01 / PARTNER APPLICATION</span><h2>{bn ? "পার্টনার হিসেবে যুক্ত হোন" : "Apply to become a partner"}</h2><p>{bn ? "আপনার প্রতিষ্ঠানের প্রোফাইল ও সহযোগিতার প্রস্তাব পাঠান। আবেদন যাচাই করে Reference Number-সহ পরবর্তী যোগাযোগ করা হবে।" : "Share your organisation profile and proposed collaboration. The team will review your application and contact you using its reference number."}</p></div><ProfessionalApplicationForm locale={locale} applicationType="partner" /></section>
  </div>;
}
