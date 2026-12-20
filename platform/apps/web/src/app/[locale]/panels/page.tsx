import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedContent from "@/components/published-content";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function PanelsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">MEDIATION / ADR PANEL</span><h1>ADR Panel</h1><p>{bn ? "যোগ্যতা, অভিজ্ঞতা, নিরপেক্ষতা ও স্বার্থের সংঘাত যাচাইয়ের ভিত্তিতে ADR Panel পরিচালনা করা হয়।" : "ADR Panel members are published only after qualifications, experience, impartiality and conflict-of-interest disclosures are verified."}</p></section>
    <section className="section-block"><div className="section-heading"><div><span className="section-index">01 / ADR PANEL</span><h2>{bn ? "যাচাইকৃত ADR Panel সদস্য" : "Approved ADR Panel members"}</h2></div><p>{bn ? "যোগ্যতা, সম্মতি ও conflict declaration যাচাই ছাড়া কোনো ব্যক্তির নাম বা পরিচয় প্রকাশ করা হবে না।" : "No name is published until qualifications, consent and conflict disclosures have been reviewed."}</p></div>
      <PublishedContent locale={locale} type="panel_member" emptyTitle={bn ? "ADR Panel তালিকা প্রস্তুত করা হচ্ছে" : "ADR Panel roster is being prepared"} emptyDescription={bn ? "যাচাইকৃত ADR Panel সদস্য Admin Panel → CMS & Content থেকে Publish করলে Panel -1, Panel -2 ইত্যাদি ভাগে এখানে প্রদর্শিত হবে।" : "Verified ADR Panel members published from Admin Panel → CMS & Content will appear here under numbered sections such as Panel -1 and Panel -2."} />
    </section>
  </div>;
}
