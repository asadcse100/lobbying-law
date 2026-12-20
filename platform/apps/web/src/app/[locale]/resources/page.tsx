import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedContent from "@/components/published-content";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function ResourcesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">LLCA / RESOURCES</span><h1>{bn ? "আইন, বিধিমালা ও রিসোর্স" : "Legal framework & resources"}</h1><p>{bn ? "প্রাসঙ্গিক সার্কুলার, অনুমোদিত নথি, গবেষণা ও ডাউনলোড এক জায়গায়।" : "Relevant circulars, approved documents, research and downloads in one place."}</p></section>
    <section className="section-block"><div className="section-heading"><div><span className="section-index">01 / OFFICIAL FRAMEWORK</span><h2>{bn ? "বাংলাদেশ ব্যাংকের নির্দেশনা" : "Bangladesh Bank directions"}</h2></div><p>{bn ? "প্রযোজ্য নির্দেশনা ও সর্বশেষ সংশোধনী যাচাই করে ব্যবহার করুন।" : "Refer to applicable directions and verify subsequent amendments before relying on them."}</p></div>
      <div className="resource-list"><a className="resource-item" href="https://www.bb.org.bd/mediaroom/circulars/brpd-2/nov292026brpd-2l19.pdf" target="_blank" rel="noreferrer"><span>29 NOV 2026 · BRPD-2</span><strong>{bn ? "মধ্যস্থতাকারী প্রতিষ্ঠান তালিকাভুক্তির সার্কুলার লেটার নং ১৯" : "Circular Letter No. 19 — Enlistment of mediation intermediary institutions"}</strong><b>PDF ↗</b></a></div>
    </section>
    <section className="section-block"><div className="section-heading"><div><span className="section-index">02 / APPROVED DOCUMENTS</span><h2>{bn ? "অনুমোদিত বিধিমালা ও ফর্ম" : "Approved rules and forms"}</h2></div><p>{bn ? "শুধুমাত্র প্রতিষ্ঠানের অনুমোদিত বর্তমান সংস্করণ এখানে প্রকাশ করা হবে।" : "Only current, institution-approved versions will be published here."}</p></div><PublishedContent locale={locale} type="resource" emptyTitle={bn ? "এখনো কোনো নথি প্রকাশিত হয়নি" : "No approved resources published yet"} emptyDescription={bn ? "Admin Panel → CMS & Content থেকে অনুমোদিত resource যোগ করুন।" : "Add approved resources from Admin Panel → CMS & Content."} /></section>
    <section className="section-block"><div className="section-heading"><div><span className="section-index">03 / RESEARCH & PUBLICATIONS</span><h2>{bn ? "গবেষণা ও প্রকাশনা" : "Research & publications"}</h2></div><p>{bn ? "আইন, নীতি, ব্যবসা ও মধ্যস্থতা বিষয়ে অনুমোদিত গবেষণা ও প্রতিবেদন।" : "Approved research and reports on law, policy, business and mediation."}</p></div><PublishedContent locale={locale} type="publication" emptyTitle={bn ? "নতুন গবেষণা শিগগির প্রকাশিত হবে" : "Research publications will appear here"} emptyDescription={bn ? "Admin Panel → CMS & Content থেকে Research / Publication তৈরি করুন।" : "Create Research / Publication entries in Admin Panel → CMS & Content."} /></section>
  </div>;
}
