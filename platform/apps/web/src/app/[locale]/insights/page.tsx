import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedInsights from "@/components/published-insights";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function InsightsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero insights-hero">
      <span className="section-index">RESOURCES / INSIGHTS</span>
      <h1>{bn ? "বিশ্লেষণ ও আপডেট" : "Insights & perspectives"}</h1>
      <p>{bn ? "আইন, নীতি, মধ্যস্থতা, কর্পোরেট গভর্ন্যান্স এবং regulatory developments নিয়ে আমাদের বিশ্লেষণ ও মতামত।" : "Analysis and perspectives on law, policy, mediation, corporate governance and regulatory developments."}</p>
    </section>
    <section className="section-block insights-blog-section">
      <div className="section-heading">
        <div><span className="section-index">THE JOURNAL / LATEST ARTICLES</span><h2>{bn ? "সাম্প্রতিক প্রকাশনা" : "Latest articles"}</h2></div>
        <p>{bn ? "সম্পাদিত, যাচাইকৃত এবং অনুমোদিত কনটেন্ট।" : "Editorially prepared, reviewed and approved perspectives."}</p>
      </div>
      <PublishedInsights locale={locale} />
    </section>
  </div>;
}
