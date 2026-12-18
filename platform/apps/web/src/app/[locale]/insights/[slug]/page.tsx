import { notFound } from "next/navigation";
import { isLocale } from "@/lib/locale";
import PublishedInsightArticle from "@/components/published-insight-article";


export default async function InsightArticlePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  return <div className="inner-page"><PublishedInsightArticle locale={locale} slug={slug} /></div>;
}
