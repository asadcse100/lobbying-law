import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import { RESOURCE_CATEGORIES } from "@/lib/resource-config";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function ResourcesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";

  return (
    <div className="inner-page resource-hub-page">
      <section className="resource-hub-hero">
        <div className="resource-hub-hero-copy">
          <span className="section-index">LLCA / KNOWLEDGE CENTRE</span>
          <h1>{bn ? "রিসোর্স ও জ্ঞানভান্ডার" : "Resources & Knowledge Centre"}</h1>
          <p>
            {bn
              ? "আইন, ব্যবসা, নীতি ও মধ্যস্থতা বিষয়ে ছবি, ভিডিও, ই-বুক, ব্যবহারিক গাইড এবং গবেষণামূলক প্রকাশনা—একটি সুসংগঠিত সংগ্রহে।"
              : "A considered collection of visual records, videos, e-books, practical guides and research on law, business, policy and mediation."}
          </p>
          <div className="resource-hub-hero-foot">
            <span>{bn ? "প্রাতিষ্ঠানিক জ্ঞানভান্ডার" : "INSTITUTIONAL KNOWLEDGE LIBRARY"}</span>
            <span>{bn ? "চারটি কনটেন্ট সংগ্রহ" : "FOUR CURATED COLLECTIONS"}</span>
          </div>
        </div>
        <aside className="resource-hub-hero-art" aria-label={bn ? "জ্ঞান ও গবেষণা" : "Knowledge and research"}>
          <span className="resource-hub-art-top">LOBBYING AND THE LAW</span>
          <div className="resource-hub-art-orbit" aria-hidden="true">
            <i className="resource-orbit-one" />
            <i className="resource-orbit-two" />
            <span>LL</span>
          </div>
          <strong>{bn ? "জ্ঞান থেকে\nসঠিক সিদ্ধান্ত" : "Knowledge for\ninformed decisions"}</strong>
          <span className="resource-hub-art-bottom">MEDIA / GUIDES / RESEARCH</span>
        </aside>
      </section>

      <section className="section-block resource-hub-collections">
        <div className="section-heading">
          <div>
            <span className="section-index">THE LIBRARY / FOUR COLLECTIONS</span>
            <h2>{bn ? "আপনার প্রয়োজনীয় সংগ্রহ বেছে নিন" : "Explore the library"}</h2>
          </div>
          <p>
            {bn
              ? "প্রতিটি সংগ্রহে বিষয়ভিত্তিক কনটেন্ট, সংক্ষিপ্ত বিবরণ এবং প্রাসঙ্গিক মিডিয়া বা ডাউনলোড লিংক থাকবে।"
              : "Browse each collection for curated content, concise context and relevant media or download links."}
          </p>
        </div>

        <div className="resource-category-grid">
          {Object.entries(RESOURCE_CATEGORIES).map(([slug, item]) => (
            <Link className={"resource-category-card resource-category-" + slug} href={"/" + locale + "/resources/" + slug} key={slug}>
              <div className="resource-category-art" aria-hidden="true">
                <span className="resource-category-art-index">{item.index}</span>
                <span className="resource-category-art-mark">{item.mark}</span>
                <span className="resource-category-art-label">{item.eyebrow}</span>
              </div>
              <div className="resource-category-copy">
                <span className="resource-category-index">{item.index} / {bn ? "সংগ্রহ" : "COLLECTION"}</span>
                <h3>{bn ? item.titleBn : item.title}</h3>
                <p>{bn ? item.cardDescriptionBn : item.cardDescription}</p>
                <span className="resource-category-link">{bn ? "সংগ্রহ দেখুন" : "Explore collection"} <b aria-hidden="true">→</b></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="resource-official-note">
        <div>
          <span className="section-index">OFFICIAL FRAMEWORK / BANGLADESH BANK</span>
          <h2>{bn ? "বাংলাদেশ ব্যাংকের নির্দেশনা" : "Official regulatory reference"}</h2>
          <p>
            {bn
              ? "প্রাসঙ্গিক সার্কুলার ও নির্দেশনার মূল কপি বাংলাদেশ ব্যাংকের ওয়েবসাইট থেকে যাচাই করে দেখুন।"
              : "Consult the original Bangladesh Bank circular and verify any subsequent directions before relying on it."}
          </p>
          <strong>{bn ? "সার্কুলার লেটার নং ১৯ · ২৯ নভেম্বর ২০২৬" : "Circular Letter No. 19 · 29 November 2026"}</strong>
        </div>
        <a href="https://www.bb.org.bd/mediaroom/circulars/brpd-2/nov292026brpd-2l19.pdf" target="_blank" rel="noopener noreferrer">
          {bn ? "মূল সার্কুলার খুলুন" : "Open official circular"} <span aria-hidden="true">↗</span>
        </a>
      </section>
    </div>
  );
}
