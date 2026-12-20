import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedContent from "@/components/published-content";
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export default async function CareersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">CAREERS / PROFESSIONAL OPPORTUNITIES</span><h1>{bn ? "আমাদের সঙ্গে কাজ করুন" : "Work with us"}</h1><p>{bn ? "আইন, ব্যবসা, গবেষণা, নীতি ও প্রাতিষ্ঠানিক মধ্যস্থতা বিষয়ে আগ্রহী পেশাজীবীদের জন্য সুযোগ।" : "Opportunities for professionals interested in law, business, research, policy and institutional mediation."}</p></section>
    <section className="section-block"><div className="section-heading"><div><span className="section-index">01 / OPEN OPPORTUNITIES</span><h2>{bn ? "বর্তমান সুযোগ" : "Current opportunities"}</h2></div><p>{bn ? "প্রতিটি বিজ্ঞপ্তি নির্দিষ্ট সময়সীমা ও আবেদনপদ্ধতিসহ Admin CMS থেকে প্রকাশ করা হবে।" : "Each listing is published through Admin CMS with its own deadline and application instructions."}</p></div><PublishedContent locale={locale} type="career" emptyTitle={bn ? "এই মুহূর্তে কোনো সুযোগ প্রকাশিত নেই" : "No open opportunities at this time"} emptyDescription={bn ? "নতুন সুযোগ প্রকাশিত হলে এখানে দেখা যাবে।" : "New opportunities will appear here when published."} /></section>
  </div>;
}