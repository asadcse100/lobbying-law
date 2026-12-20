import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedContent from "@/components/published-content";
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export default async function GovernancePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  const principles = bn ? [
    ["পেশাগত সততা","আইন, প্রযোজ্য বিধি এবং পেশাগত দায়িত্বের মধ্যে থেকে কাজ করা।"],
    ["স্বার্থের সংঘাত","প্রাসঙ্গিক স্বার্থের সংঘাত শনাক্ত, প্রকাশ ও যথাযথভাবে নিষ্পত্তি করা।"],
    ["গোপনীয়তা","ক্লায়েন্ট ও কেস-তথ্য অনুমোদিত প্রয়োজনের বাইরে প্রকাশ না করা।"],
    ["আইনসম্মত Public Affairs","স্বচ্ছ ও আইনসম্মত যোগাযোগ; কোনো সরকারি সিদ্ধান্ত বা ফলাফলের নিশ্চয়তা নয়।"]
  ] : [
    ["Professional integrity","Work within the law, applicable rules and professional duties."],
    ["Conflict of interest","Identify, disclose and appropriately address relevant conflicts."],
    ["Confidentiality","Do not disclose client or case information beyond authorised need."],
    ["Lawful public affairs","Transparent and lawful engagement; no guarantee of government decisions or outcomes."]
  ];
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">GOVERNANCE / PROFESSIONAL STANDARDS</span><h1>{bn ? "নৈতিকতা, সুশাসন ও পেশাগত মান" : "Ethics, governance & professional standards"}</h1><p>{bn ? "প্রতিষ্ঠানের কার্যক্রমে স্বচ্ছতা, পেশাগত সততা, গোপনীয়তা এবং আইনসম্মত আচরণের প্রতি অঙ্গীকার।" : "Our commitment to transparency, professional integrity, confidentiality and lawful conduct."}</p></section>
    <section className="section-block"><div className="section-heading"><div><span className="section-index">01 / GUIDING PRINCIPLES</span><h2>{bn ? "আমাদের মূল নীতিমালা" : "Guiding principles"}</h2></div><p>{bn ? "নিচের নীতিগুলো সাধারণ পরিচিতি; প্রকাশিত অনুমোদিত নীতিমালা প্রয়োজনে এদের বিস্তারিত নির্ধারণ করবে।" : "These principles are an overview. Approved published policies provide the operative details."}</p></div><div className="client-sector-grid">{principles.map(([title,body],i)=><article className="client-sector-card" key={title}><span>{String(i+1).padStart(2,"0")}</span><div><h3>{title}</h3><p>{body}</p></div></article>)}</div></section>
    <section className="section-block"><div className="section-heading"><div><span className="section-index">02 / APPROVED POLICIES</span><h2>{bn ? "অনুমোদিত নীতিমালা" : "Approved policies"}</h2></div><p>{bn ? "আইনি ও পরিচালনাগত অনুমোদন সম্পন্ন হলে নীতিমালা প্রকাশ করা হবে।" : "Policies are published once legal and operational approval is complete."}</p></div><PublishedContent locale={locale} type="governance" emptyTitle={bn ? "অনুমোদিত নীতিমালা প্রকাশিত হয়নি" : "No approved governance policies published"} emptyDescription={bn ? "Admin CMS-এ Governance type ব্যবহার করে অনুমোদিত নথি প্রকাশ করুন।" : "Publish approved documents using the Governance content type in Admin CMS."} /></section>
  </div>;
}