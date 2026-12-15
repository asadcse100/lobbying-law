import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function InsightsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <div className="inner-page"><section className="inner-hero"><span className="section-index">RESOURCES / INSIGHTS</span><h1>{bn ? "বিশ্লেষণ ও আপডেট" : "Insights and updates"}</h1><p>{bn ? "ADR, ব্যাংক ঋণ পুনরুদ্ধার, মধ্যস্থতা ও প্রাসঙ্গিক regulatory developments নিয়ে সম্পাদিত তথ্য।" : "Editorial updates on ADR, bank recovery mediation and relevant regulatory developments."}</p></section><section className="section-block"><div className="panel-notice"><span className="section-index">EDITORIAL STANDARD</span><h2>{bn ? "অনুমোদিত কনটেন্ট প্রকাশিত হলে এখানে দেখানো হবে" : "Approved insights will appear here"}</h2><p>{bn ? "আইনগত বা নিয়ন্ত্রক বিষয়ে প্রকাশিত প্রতিটি লেখা যাচাই ও editorial approval-এর পর প্রকাশিত হবে। কোনো unpublished draft-কে official guidance হিসেবে দেখানো হবে না।" : "Legal and regulatory content will be published only after source verification and editorial approval. Unpublished drafts will not be presented as official guidance."}</p><a className="text-link" href="https://www.bb.org.bd/mediaroom/circulars/brpd-2/nov292026brpd-2l19.pdf" target="_blank" rel="noreferrer">{bn ? "বাংলাদেশ ব্যাংকের সার্কুলার" : "Bangladesh Bank circular"} ↗</a></div></section></div>;
}
