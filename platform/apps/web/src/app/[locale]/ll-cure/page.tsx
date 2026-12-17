import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedContent from "@/components/published-content";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function LLCurePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">CAPABILITIES / LL-CURE</span><h1>{bn ? "গবেষণা। পুনর্গঠন। পুনরুদ্ধার।" : "Research. Restructure. Recover."}</h1><p>{bn ? "LL-CURE হলো Lobbying and The Law Company Turnover Research Zone Ecosystem—ব্যবসা পুনর্গঠন ও curative legal strategy-র জন্য একটি গবেষণাভিত্তিক উদ্যোগ।" : "LL-CURE — Lobbying and The Law Company Turnover Research Zone Ecosystem — is a research-led initiative for business restructuring and curative legal strategy."}</p></section>
    <section className="section-block"><div className="section-heading"><div><span className="section-index">01 / SPECIALIST CAPABILITIES</span><h2>{bn ? "বিশেষায়িত সক্ষমতা" : "Specialist capabilities"}</h2></div><p>{bn ? "প্রতিটি কাজের পরিধি, দায়িত্ব ও deliverables পৃথক engagement-এ নির্ধারণ করা হবে।" : "The scope, responsibilities and deliverables are defined separately for each engagement."}</p></div>
      <PublishedContent locale={locale} type="specialist_capability" emptyTitle={bn ? "সক্ষমতার তথ্য প্রকাশের অপেক্ষায়" : "Specialist capabilities are being prepared"} emptyDescription={bn ? "অনুমোদিত সক্ষমতাগুলো Admin Panel → CMS & Content থেকে Publish করলে এখানে দেখা যাবে।" : "Approved capabilities published from Admin Panel → CMS & Content will appear here."} />
    </section>
  </div>;
}
