import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import ManagedLegalPage from "@/components/managed-legal-page";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function DisclaimerPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <ManagedLegalPage locale={locale} type="disclaimer" fallback={<div className="inner-page legal-notice-page">
    <section className="inner-hero"><span className="section-index">LEGAL / DISCLAIMER</span><h1>{bn ? "গুরুত্বপূর্ণ দায়-অস্বীকার" : "Important disclaimer"}</h1><p>{bn ? "ADR-এর প্রকৃতি, স্বেচ্ছাসম্মতি ও ফলাফলের বিষয়ে গুরুত্বপূর্ণ তথ্য।" : "Important information about the voluntary nature of ADR and the absence of guaranteed outcomes."}</p></section>
    <section className="section-block legal-draft"><div className="draft-label">{bn ? "চূড়ান্ত ভাষা আইনগত অনুমোদনসাপেক্ষ" : "FINAL WORDING SUBJECT TO LEGAL APPROVAL"}</div>
      <h2>{bn ? "কোনো ফলাফলের নিশ্চয়তা নেই" : "No outcome is guaranteed"}</h2><p>{bn ? "মধ্যস্থতা আলোচনার একটি প্রক্রিয়া। ঋণ আদায়, সমঝোতা, নির্দিষ্ট সময়ের মধ্যে নিষ্পত্তি বা অন্য কোনো নির্দিষ্ট ফলাফলের নিশ্চয়তা দেওয়া হয় না।" : "Mediation is a process for discussion. No loan recovery, settlement, resolution within a fixed period or other specific outcome is guaranteed."}</p>
      <h2>{bn ? "মধ্যস্থতা স্বেচ্ছাসম্মত" : "Mediation requires consent"}</h2><p>{bn ? "প্রাথমিক website form বা enquiry mediation শুরু করে না। প্রযোজ্য বাংলাদেশ ব্যাংক নির্দেশনা ও অনুমোদিত Rules মেনে প্রয়োজনীয় পক্ষসমূহের পারস্পরিক লিখিত সম্মতি ছাড়া mediation শুরু হবে না।" : "An initial website form or enquiry does not commence mediation. Mediation will not begin without the required mutual written consent under applicable Bangladesh Bank directions and approved Rules."}</p>
      <h2>{bn ? "বাংলাদেশ ব্যাংকের ভূমিকা" : "Bangladesh Bank listing"}</h2><p>{bn ? "BRPD-2 Circular Letter No. 19, ২৯ নভেম্বর ২০২৬-এ প্রতিষ্ঠানের নাম ADR মধ্যস্থতাকারী প্রতিষ্ঠান হিসেবে তালিকাভুক্ত করা হয়েছে। এটি বাংলাদেশ ব্যাংকের নিজস্ব বিভাগ, একচেটিয়া নিয়োগ বা কোনো ফলাফলের endorsement নয়।" : "The company is listed as an ADR intermediary institution under BRPD-2 Circular Letter No. 19 dated 29 November 2026. This does not make the company a Bangladesh Bank department, imply an exclusive appointment or constitute endorsement of any outcome."}</p>
      <a className="text-link" href="https://www.bb.org.bd/mediaroom/circulars/brpd-2/nov292026brpd-2l19.pdf" target="_blank" rel="noreferrer">{bn ? "অফিসিয়াল সার্কুলার দেখুন" : "Read the official circular"} ↗</a>
    </section>
  </div>} />;
}
