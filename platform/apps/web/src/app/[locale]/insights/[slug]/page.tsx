import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedInsightArticle from "@/components/published-insight-article";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export const dynamicParams = true;

export default async function InsightArticlePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  return <div className="inner-page"><PublishedInsightArticle locale={locale} slug={slug} /></div>;
}
