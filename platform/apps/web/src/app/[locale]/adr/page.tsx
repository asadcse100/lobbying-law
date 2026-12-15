import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function ADRPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  const principles = bn ? [["নিরপেক্ষতা","মধ্যস্থতাকারীর নিরপেক্ষতা ও স্বার্থের সংঘাত যাচাই।"],["সম্মতি","প্রয়োজনীয় লিখিত সম্মতি ছাড়া mediation শুরু নয়।"],["গোপনীয়তা","কেস-তথ্য ও নথিতে অনুমোদিত সীমিত প্রবেশাধিকার।"]] : [["Impartiality","Mediator impartiality and conflict screening."],["Consent","No mediation before required written consent."],["Confidentiality","Restricted access to case information and documents."]];
  return <div className="inner-page"><section className="inner-hero"><span className="section-index">LLCA / ADR CENTRE</span><h1>{bn ? "বিকল্প বিরোধ নিষ্পত্তি" : "Alternative Dispute Resolution"}</h1><p>{bn ? "বাণিজ্যিক ও প্রাতিষ্ঠানিক বিরোধে নিরপেক্ষ মধ্যস্থতা, সুশৃঙ্খল প্রক্রিয়া এবং গোপনীয়তার প্রতি অঙ্গীকার।" : "Neutral mediation, structured process and respect for confidentiality in commercial and institutional disputes."}</p><div className="hero-buttons"><Link className="button" href={`/${locale}/apply`}>{bn ? "ADR অনুরোধ" : "Request ADR"} ↗</Link><Link className="button button-outline" href={`/${locale}/bank-recovery-adr`}>{bn ? "ব্যাংক রিকভারি ADR" : "Bank Recovery ADR"} →</Link></div></section><section className="section-block"><div className="section-heading"><div><span className="section-index">01 / PRINCIPLES</span><h2>{bn ? "প্রক্রিয়ার ভিত্তি" : "Principles of the process"}</h2></div><p>{bn ? "নিরপেক্ষতা, স্বেচ্ছাসম্মতি, গোপনীয়তা, স্বার্থের সংঘাত যাচাই এবং প্রযোজ্য বিধিমালা অনুসরণ।" : "Impartiality, voluntary consent, confidentiality, conflict screening and compliance with applicable Rules."}</p></div><div className="programme-grid">{principles.map(([title,desc],i)=><article className="programme-card" key={title}><span className="card-index">0{i+1}</span><div><h3>{title}</h3><p>{desc}</p></div></article>)}</div></section></div>;
}
