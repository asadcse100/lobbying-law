import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import ProfessionalApplicationForm from "@/components/professional-application-form";
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export default async function MACapitalAdvisorPage({ params }: { params: Promise<{ locale: string }> }) {
 const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
 return <div className="inner-page"><section className="inner-hero"><span className="section-index">CAPABILITIES / CORPORATE FINANCE</span><h1>M&amp;A and Capital Advisor</h1><p>{bn ? "Merger & Acquisition, capital structuring, strategic investment ও corporate advisory বিষয়ে প্রাথমিক আলোচনা শুরু করুন।" : "Start a conversation about mergers and acquisitions, capital structuring, strategic investment and corporate advisory."}</p></section><section className="section-block form-section"><div className="form-intro"><span className="section-index">01 / ADVISORY ENQUIRY</span><h2>{bn ? "আপনার প্রয়োজন জানান" : "Tell us about your mandate"}</h2><p>{bn ? "প্রাথমিক তথ্যের ভিত্তিতে আমাদের টিম আপনার সঙ্গে যোগাযোগ করবে।" : "Our team will contact you after reviewing the initial information."}</p></div><ProfessionalApplicationForm locale={locale} applicationType="ma_capital_advisor" /></section></div>;
}
