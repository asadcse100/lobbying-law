import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedContent from "@/components/published-content";
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export default async function CaseStudiesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">EXPERIENCE / CASE STUDIES</span><h1>{bn ? "নির্বাচিত কাজের অভিজ্ঞতা" : "Selected case studies"}</h1><p>{bn ? "ক্লায়েন্টের গোপনীয়তা, অনুমতি ও নথিভিত্তিক যাচাই সাপেক্ষে প্রকাশিত অভিজ্ঞতার সারসংক্ষেপ।" : "Approved summaries of selected work, subject to client confidentiality, permission and documentary verification."}</p></section>
    <section className="section-block"><div className="section-heading"><div><span className="section-index">01 / APPROVED MATTERS</span><h2>{bn ? "প্রকাশিত Case Studies" : "Published case studies"}</h2></div><p>{bn ? "কোনো client identity, confidential case material বা ব্যক্তিগত তথ্য অনুমতি ছাড়া প্রকাশ করা হবে না।" : "No client identity, confidential case material or personal information is published without permission."}</p></div>
      <PublishedContent locale={locale} type="case_study" emptyTitle={bn ? "যাচাইকৃত Case Study এখনো প্রকাশিত হয়নি" : "No verified case studies published yet"} emptyDescription={bn ? "Admin Panel → CMS & Content থেকে অনুমোদিত case study তৈরি করুন।" : "Create an approved case study in Admin Panel → CMS & Content."} />
    </section>
  </div>;
}