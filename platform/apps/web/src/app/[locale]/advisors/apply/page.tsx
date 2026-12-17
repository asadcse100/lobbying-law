import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import ProfessionalApplicationForm from "@/components/professional-application-form";
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export default async function AdvisorApplyPage({ params }: { params: Promise<{ locale: string }> }) {
 const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
 return <div className="inner-page"><section className="inner-hero"><span className="section-index">THE COMPANY / ADVISERS</span><h1>{bn ? "উপদেষ্টা হিসেবে আবেদন" : "Apply as an Advisor"}</h1><p>{bn ? "আপনার পেশাগত অভিজ্ঞতা, advisory expertise এবং সম্ভাব্য অবদানের বিবরণ পাঠান।" : "Share your professional experience, advisory expertise and potential contribution."}</p></section><section className="section-block form-section"><div className="form-intro"><span className="section-index">01 / ADVISOR APPLICATION</span><h2>{bn ? "আপনার প্রোফাইল" : "Your profile"}</h2><p>{bn ? "আবেদনটি Admin Panel থেকে পর্যালোচনা ও পরিচালনা করা হবে।" : "Your application will be reviewed and managed in the Admin Panel."}</p></div><ProfessionalApplicationForm locale={locale} applicationType="advisor" /></section></div>;
}
