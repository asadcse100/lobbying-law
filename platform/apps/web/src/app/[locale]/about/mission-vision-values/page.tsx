import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedContent from "@/components/published-content";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function MissionVisionValuesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isLocale(locale)) notFound();

  const bn = locale === "bn";

  return (
    <div className="inner-page legal-notice-page mission-values-page">
      <section className="inner-hero">
        <span className="section-index">ABOUT / OUR PRINCIPLES</span>
        <h1>{bn ? "মিশন, ভিশন ও মূলনীতি" : "Mission, Vision & Core Values"}</h1>
        <p>
          {bn
            ? "আমাদের প্রাতিষ্ঠানিক উদ্দেশ্য, দীর্ঘমেয়াদি দৃষ্টিভঙ্গি এবং কাজের নীতিমালা।"
            : "Our institutional purpose, long-term outlook and the principles that guide our work."}
        </p>
      </section>

      <section className="section-block legal-document rich-content-rendered">
        <PublishedContent
          locale={locale}
          type="mission_value"
          emptyTitle={bn ? "প্রাতিষ্ঠানিক নীতিমালা প্রকাশের অপেক্ষায়" : "Our principles are being prepared"}
          emptyDescription={
            bn
              ? "Admin Panel → CMS & Content থেকে Mission / Vision / Core Value entry Publish করলে এখানে প্রকাশিত হবে।"
              : "Publish Mission / Vision / Core Value entries from Admin Panel → CMS & Content to display them here."
          }
        />
      </section>
    </div>
  );
}
