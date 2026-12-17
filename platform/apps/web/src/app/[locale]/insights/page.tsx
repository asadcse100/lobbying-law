import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedContent from "@/components/published-content";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function InsightsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">RESOURCES / INSIGHTS</span><h1>{bn ? "বিশ্লেষণ ও আপডেট" : "Insights and updates"}</h1><p>{bn ? "ADR, ব্যাংক ঋণ পুনরুদ্ধার, মধ্যস্থতা ও প্রাসঙ্গিক regulatory developments নিয়ে সম্পাদিত তথ্য।" : "Editorial updates on mediation, bank recovery, legal strategy and relevant regulatory developments."}</p></section>
    <section className="section-block"><div className="section-heading"><div><span className="section-index">EDITORIAL / PUBLISHED</span><h2>{bn ? "প্রকাশিত বিশ্লেষণ" : "Published insights"}</h2></div><p>{bn ? "প্রতিটি লেখা যাচাই ও editorial approval-এর পর প্রকাশিত হবে।" : "Each article is published after source verification and editorial approval."}</p></div>
      <PublishedContent locale={locale} type="insight" emptyTitle={bn ? "নতুন বিশ্লেষণ শিগগির প্রকাশিত হবে" : "Insights will be published here"} emptyDescription={bn ? "Admin Panel → CMS & Content থেকে Insight তৈরি করে Publish করুন।" : "Create an Insight in Admin Panel → CMS & Content and publish it to display it here."} />
    </section>
  </div>;
}
