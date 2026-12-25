import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import ResourceLibrary from "@/components/resource-library";
import { isResourceCategory, RESOURCE_CATEGORIES, type ResourceCategory } from "@/lib/resource-config";

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    Object.keys(RESOURCE_CATEGORIES).map((category) => ({ locale, category }))
  );
}

export default async function ResourceCategoryPage({ params }: { params: Promise<{ locale: string; category: string }> }) {
  const { locale, category } = await params;
  if (!isLocale(locale) || !isResourceCategory(category)) notFound();
  const bn = locale === "bn";
  const collection = RESOURCE_CATEGORIES[category];

  return (
    <div className="inner-page resource-library-page">
      <section className="inner-hero resource-library-hero">
        <Link className="resource-back-link" href={"/" + locale + "/resources"}>
          <span aria-hidden="true">←</span> {bn ? "রিসোর্স মূল পাতা" : "Resources home"}
        </Link>
        <span className="section-index">{collection.index} / {collection.eyebrow}</span>
        <h1>{bn ? collection.titleBn : collection.title}</h1>
        <p>{bn ? collection.descriptionBn : collection.description}</p>
      </section>
      <section className="section-block resource-library-section">
        <div className="resource-library-section-heading">
          <div>
            <span className="section-index">{bn ? "সংগ্রহ / প্রকাশিত কনটেন্ট" : "COLLECTION / PUBLISHED CONTENT"}</span>
            <h2>{bn ? "সংগ্রহের সব কনটেন্ট" : "Browse the collection"}</h2>
          </div>
          <p>{bn ? "শুধুমাত্র অনুমোদিত ও প্রকাশিত কনটেন্ট এখানে দেখানো হয়।" : "Only approved and published content is shown in this collection."}</p>
        </div>
        <ResourceLibrary locale={locale} category={category as ResourceCategory} />
      </section>
    </div>
  );
}
