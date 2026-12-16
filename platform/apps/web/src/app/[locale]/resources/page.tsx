import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function ResourcesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">LLCA / RESOURCES</span><h1>{bn ? "আইন, বিধিমালা ও রিসোর্স" : "Legal framework & resources"}</h1><p>{bn ? "প্রাসঙ্গিক সার্কুলার ও অনুমোদিত নথি এক জায়গায়। নতুন নথি প্রকাশের আগে version ও approval যাচাই করা হবে।" : "Relevant circulars and approved documents in one place. Documents will be published only after version and approval checks."}</p></section>
    <section className="section-block"><div className="section-heading"><div><span className="section-index">01 / OFFICIAL FRAMEWORK</span><h2>{bn ? "বাংলাদেশ ব্যাংকের নির্দেশনা" : "Bangladesh Bank directions"}</h2></div><p>{bn ? "প্রযোজ্য নির্দেশনা ও সর্বশেষ সংশোধনী যাচাই করে ব্যবহার করুন।" : "Refer to the applicable directions and verify subsequent amendments before relying on them."}</p></div>
      <div className="resource-list"><a className="resource-item" href="https://www.bb.org.bd/mediaroom/circulars/brpd-2/nov292026brpd-2l19.pdf" target="_blank" rel="noreferrer"><span>29 NOV 2026 · BRPD-2</span><strong>{bn ? "ADR মধ্যস্থতাকারী প্রতিষ্ঠান তালিকাভুক্তির সার্কুলার লেটার নং ১৯" : "Circular Letter No. 19 — Enlistment of ADR intermediary institutions"}</strong><b>PDF ↗</b></a></div>
    </section>
    <section className="section-block resources-note"><span className="section-index">02 / APPROVED DOCUMENTS</span><h2>{bn ? "অনুমোদিত LLCA বিধিমালা ও ফর্ম যুক্ত করা হবে" : "Approved LLCA Rules and forms will be published here"}</h2><p>{bn ? "কোম্পানির অনুমোদিত সর্বশেষ সংস্করণ না পাওয়া পর্যন্ত কোনো draft বা অন্য প্রতিষ্ঠানের নথি LLCA নথি হিসেবে প্রকাশ করা হবে না।" : "No draft or third-party institution's document will be presented as an LLCA document until the current approved version is verified."}</p></section>
  </div>;
}
