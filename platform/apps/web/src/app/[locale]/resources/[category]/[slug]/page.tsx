import { notFound } from "next/navigation";
import { isLocale } from "@/lib/locale";
import ResourceEntryDetail from "@/components/resource-entry-detail";
import { isResourceCategory, type ResourceCategory } from "@/lib/resource-config";

export default async function ResourceEntryPage({ params }: { params: Promise<{ locale: string; category: string; slug: string }> }) {
  const { locale, category, slug } = await params;
  if (!isLocale(locale) || !isResourceCategory(category)) notFound();
  return (
    <div className="inner-page resource-entry-page">
      <ResourceEntryDetail locale={locale} category={category as ResourceCategory} slug={slug} />
    </div>
  );
}
