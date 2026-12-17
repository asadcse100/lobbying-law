import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedContent from "@/components/published-content";
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export default async function BoardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">THE COMPANY / BOARD</span><h1>{bn ? "পরিচালনা পর্ষদ" : "Board of Directors"}</h1><p>{bn ? "কোম্পানির পরিচালনা পর্ষদের অনুমোদিত পরিচিতি ও দায়িত্ব।" : "Approved profiles and responsibilities of the company's board leadership."}</p></section>
    <section className="section-block"><div className="section-heading"><div><span className="section-index">01 / GOVERNANCE</span><h2>{bn ? "বোর্ড সদস্যবৃন্দ" : "Board members"}</h2></div><p>{bn ? "বোর্ডের তথ্য যাচাই ও অনুমোদনের পর প্রকাশিত হয়।" : "Board profiles are published only after verification and approval."}</p></div>
      <PublishedContent locale={locale} type="board_member" emptyTitle={bn ? "বোর্ডের তথ্য আপডেট করা হচ্ছে" : "Board profiles are being updated"} emptyDescription={bn ? "Admin Panel → CMS & Content-এ Board profile তৈরি করে Publish করলে এখানে দেখা যাবে।" : "Create and publish Board profiles in Admin Panel → CMS & Content to display them here."} />
    </section>
  </div>;
}
