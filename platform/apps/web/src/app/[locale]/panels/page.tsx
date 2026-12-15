import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function PanelsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">LLCA / PANELS & NEUTRALS</span><h1>{bn ? "নিরপেক্ষ মধ্যস্থতাকারী" : "Panels and neutrals"}</h1><p>{bn ? "যোগ্যতা, অভিজ্ঞতা, নিরপেক্ষতা ও স্বার্থের সংঘাত যাচাইয়ের ভিত্তিতে প্যানেল পরিচালনা।" : "Panel information is managed around verified qualifications, experience, impartiality and conflict-of-interest disclosures."}</p></section>
    <section className="section-block"><div className="panel-notice"><span className="section-index">ROSTER PUBLICATION STANDARD</span><h2>{bn ? "যাচাই শেষ হওয়ার পরই সদস্যদের নাম প্রকাশ করা হবে" : "Only verified panel members will be published"}</h2><p>{bn ? "প্রতিটি সদস্যের যোগ্যতা, সম্মতি, expertise, ভাষা, availability এবং conflict declaration যাচাই ছাড়া কোনো নাম বা পদবি প্রকাশ করা হবে না।" : "No name or title is published until qualifications, consent, expertise, language, availability and conflict declarations have been reviewed."}</p><p>{bn ? "প্যানেল তালিকা চূড়ান্ত হওয়ার পর এই পৃষ্ঠায় panel, sector, expertise ও language অনুযায়ী অনুসন্ধান সুবিধা যুক্ত হবে।" : "When the roster is approved, this page will support filtering by panel, sector, expertise and language."}</p></div></section>
  </div>;
}
