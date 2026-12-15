import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function PartnersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">THE COMPANY / PARTNERS</span><h1>{bn ? "অংশীদার ও সহযোগিতা" : "Partners and collaborations"}</h1><p>{bn ? "প্রাতিষ্ঠানিক সহযোগিতা, প্রকল্পভিত্তিক অংশীদারিত্ব ও professional networks।" : "Institutional collaborations, project partnerships and professional networks."}</p></section>
    <section className="section-block"><div className="panel-notice"><span className="section-index">PUBLICATION STANDARD</span><h2>{bn ? "যাচাইকৃত অনুমতি ছাড়া কোনো logo বা partner name প্রকাশ করা হবে না" : "Partner names and logos require verified publication approval"}</h2><p>{bn ? "এই পৃষ্ঠায় কোনো প্রতিষ্ঠানের নাম বা logo যুক্ত করার আগে লিখিত অনুমতি, collaboration status এবং ব্যবহারের সঠিক পরিধি নিশ্চিত করতে হবে।" : "Before adding any organisation name or logo, confirm written permission, the current collaboration status and the permitted scope of use."}</p></div></section>
  </div>;
}
