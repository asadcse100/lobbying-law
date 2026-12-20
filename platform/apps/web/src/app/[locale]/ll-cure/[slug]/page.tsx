import { notFound } from "next/navigation";
import { isLocale } from "@/lib/locale";
import PublishedLLCureArticle from "@/components/published-ll-cure-article";

export default async function LLCureDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  return <div className="inner-page"><PublishedLLCureArticle locale={locale} slug={slug} /></div>;
}
