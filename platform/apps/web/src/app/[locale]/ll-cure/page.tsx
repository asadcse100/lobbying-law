import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedLLCure from "@/components/published-ll-cure";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function LLCurePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";

  return (
    <div className="inner-page">
      <section className="inner-hero insights-hero ll-cure-hero">
        <span className="section-index">CAPABILITIES / LL-CURE</span>
        <h1>{bn ? "গবেষণা। পুনর্গঠন। পুনরুদ্ধার।" : "Research. Restructure. Recover."}</h1>
        <p>
          {bn
            ? "LL-CURE হলো ব্যবসা পুনর্গঠন, আর্থিক পুনরুদ্ধার এবং curative legal strategy-র জন্য Lobbying and The Law Company-এর গবেষণাভিত্তিক উদ্যোগ।"
            : "A research-led initiative of Lobbying and The Law Company focused on business restructuring, financial rehabilitation and curative legal strategy."}
        </p>
      </section>

      <section className="section-block insights-blog-section ll-cure-listing-section">
        <div className="section-heading">
          <div>
            <span className="section-index">THE LL-CURE FRAMEWORK / CAPABILITY LIBRARY</span>
            <h2>{bn ? "বিশেষায়িত সক্ষমতা" : "Specialist capabilities"}</h2>
          </div>
          <p>
            {bn
              ? "গবেষণা, মূল্যায়ন, পুনর্গঠন ও পুনরুদ্ধার বিষয়ে আমাদের প্রকাশিত সক্ষমতা ও কৌশলগত ক্ষেত্রসমূহ।"
              : "Explore our published research areas, specialist capabilities and strategic approaches to business recovery."}
          </p>
        </div>
        <PublishedLLCure locale={locale} />
      </section>
    </div>
  );
}
