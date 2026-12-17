import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import ProfessionalApplicationForm from "@/components/professional-application-form";
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export default async function MediatorApplyPage({ params }: { params: Promise<{ locale: string }> }) {
 const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
 return <div className="inner-page"><section className="inner-hero"><span className="section-index">MEDIATION / PANEL APPLICATION</span><h1>{bn ? "মধ্যস্থতাকারী হিসেবে আবেদন" : "Apply as a Mediator"}</h1><p>{bn ? "যোগ্যতা, অভিজ্ঞতা, নিরপেক্ষতা ও প্রাসঙ্গিক ক্ষেত্রের তথ্য দিন। যাচাই ও অনুমোদন ছাড়া কোনো panel appointment নিশ্চিত নয়।" : "Submit your qualifications, experience, impartiality information and areas of practice. Panel appointment is subject to review and approval."}</p></section><section className="section-block form-section"><div className="form-intro"><span className="section-index">01 / MEDIATOR APPLICATION</span><h2>{bn ? "আপনার পেশাগত প্রোফাইল" : "Your professional profile"}</h2><p>{bn ? "প্রাথমিক আবেদন জমা দিলে একটি Reference Number দেওয়া হবে।" : "A reference number will be issued after your initial application is submitted."}</p></div><ProfessionalApplicationForm locale={locale} applicationType="mediator" /></section></div>;
}
