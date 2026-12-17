import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedContent from "@/components/published-content";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function PanelsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">MEDIATION / CONCILIATION PANEL</span><h1>{bn ? "Conciliation Panel" : "Conciliation Panel"}</h1><p>{bn ? "যোগ্যতা, অভিজ্ঞতা, নিরপেক্ষতা ও স্বার্থের সংঘাত যাচাইয়ের ভিত্তিতে প্যানেল পরিচালনা।" : "Panel information is managed around verified qualifications, experience, impartiality and conflict-of-interest disclosures."}</p></section>
    <section className="section-block"><div className="section-heading"><div><span className="section-index">01 / APPROVED PANEL</span><h2>{bn ? "অনুমোদিত প্যানেল সদস্য" : "Approved panel members"}</h2></div><p>{bn ? "প্রতিটি সদস্যের যোগ্যতা, সম্মতি ও conflict declaration যাচাই ছাড়া কোনো নাম প্রকাশ করা হবে না।" : "No name is published until qualifications, consent and conflict disclosures have been reviewed."}</p></div>
      <PublishedContent locale={locale} type="panel_member" emptyTitle={bn ? "প্যানেল তালিকা প্রস্তুত করা হচ্ছে" : "Panel roster is being prepared"} emptyDescription={bn ? "যাচাইকৃত Conciliation Panel সদস্য Admin Panel → CMS & Content থেকে Publish করলে এখানে প্রদর্শিত হবে।" : "Verified Conciliation Panel members published from Admin Panel → CMS & Content will appear here."} />
    </section>
  </div>;
}
