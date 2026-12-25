"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Article = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  published_at: string | null;
  metadata: Record<string, unknown> | null;
};

function articleImage(article: Article) {
  const value = article.metadata?.cover_image;
  return typeof value === "string" ? value : "";
}

function articleCategory(article: Article, bn: boolean) {
  return String(article.metadata?.category ?? (bn ? "বিশ্লেষণ" : "Insights"));
}

export default function PublishedInsightArticle({ locale, slug }: { locale: Locale; slug: string }) {
  const bn = locale === "bn";
  const [article, setArticle] = useState<Article | null>(null);
  const [otherArticles, setOtherArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    apiRequest<{ data: Article[] }>(
      "/api/v1/public/content?type=insight&locale=" + locale + "&slug=" + encodeURIComponent(slug)
    )
      .then((result) => {
        if (active) setArticle(result.data[0] ?? null);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Article could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    // Load the published journal separately so a recommendation failure never blocks the article.
    apiRequest<{ data: Article[] }>("/api/v1/public/content?type=insight&locale=" + locale)
      .then((result) => {
        if (active) setOtherArticles(result.data.filter((item) => item.slug !== slug));
      })
      .catch(() => {
        if (active) setOtherArticles([]);
      });

    return () => {
      active = false;
    };
  }, [locale, slug]);

  if (loading) {
    return <section className="section-block"><div className="insights-loading">{bn ? "প্রবন্ধ লোড হচ্ছে…" : "Loading article…"}</div></section>;
  }

  if (error || !article) {
    return (
      <section className="section-block">
        <div className="published-empty">
          <strong>{bn ? "প্রবন্ধটি পাওয়া যায়নি" : "Article not found"}</strong>
          <p>{bn ? "প্রবন্ধটি আর প্রকাশিত নেই অথবা ঠিকানা ভুল।" : "This article may have been unpublished or the address is incorrect."}</p>
          <Link className="text-link" href={"/" + locale + "/insights"}>← {bn ? "সব প্রকাশনা" : "All insights"}</Link>
        </div>
      </section>
    );
  }

  const meta = article.metadata ?? {};
  const image = articleImage(article);
  const category = articleCategory(article, bn);
  const author = String(meta.author ?? "Lobbying and The Law");
  const readTime = Number(meta.read_time ?? 5);
  const date = article.published_at ? new Date(article.published_at) : null;
  const sidebarArticles = otherArticles.slice(0, 2);
  const bottomArticles = otherArticles.slice(2, 5);

  return (
    <div className="inner-page insight-article-detail-page">
      <div className="insight-article-back insight-article-back-top">
        <Link className="button button-outline" href={"/" + locale + "/insights"}>
          ← {bn ? "সব প্রকাশনা" : "Back to insights"}
        </Link>
      </div>

      <article className="insight-article">
        <header className="insight-article-header">
          <span className="section-index">{bn ? "প্রকাশনা / বিশ্লেষণ" : "THE JOURNAL / INSIGHTS"}</span>
          <div className="insight-blog-meta insight-article-meta">
            <span>{category}</span>
            {date && (
              <time dateTime={article.published_at ?? undefined}>
                {date.toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric" })}
              </time>
            )}
          </div>
          <h1>{article.title}</h1>
          {article.excerpt && <p className="insight-article-excerpt">{article.excerpt}</p>}
          <div className="insight-article-byline">
            <span>{author}</span>
            <span>{readTime} {bn ? "মিনিট" : "min read"}</span>
          </div>
        </header>

        {image && (
          <figure className="insight-article-cover">
            <Image
              src={image}
              alt={String(meta.cover_image_alt ?? article.title)}
              width={1440}
              height={880}
              sizes="(max-width: 1000px) 100vw, 1040px"
              priority
              unoptimized
            />
          </figure>
        )}

        <div className="insight-article-content-layout">
          <div className="insight-article-main-column">
            <div className="insight-article-body rich-content-rendered" dangerouslySetInnerHTML={{ __html: article.body ?? "" }} />

            <section className="insight-article-journal-cta insight-related-card" aria-label={bn ? "আরও প্রকাশনা" : "Explore the Insights journal"}>
              <div className="insight-article-journal-cta-copy">
                <span className="insight-sidebar-eyebrow">{bn ? "THE JOURNAL" : "THE JOURNAL"}</span>
                <p>{bn ? "আরও বিশ্লেষণ ও প্রকাশিত লেখা পড়তে Insights জার্নাল ঘুরে দেখুন।" : "Explore the Insights journal for more published perspectives."}</p>
              </div>
              <Link href={"/" + locale + "/insights"}>
                {bn ? "সব Insights দেখুন" : "Explore all insights"} <span aria-hidden="true">→</span>
              </Link>
            </section>

            <footer className="insight-article-bottom">
              <span>{bn ? "আরও বিশ্লেষণ" : "More perspectives"}</span>
              <Link href={"/" + locale + "/insights"}>{bn ? "সব প্রবন্ধ দেখুন" : "Explore all articles"} →</Link>
            </footer>
          </div>

          <aside className="insight-article-sidebar">
            <section className="insight-article-ad-slot" aria-label={bn ? "বিজ্ঞাপনের স্থান" : "Advertisement"}>
              <span className="insight-sidebar-eyebrow">{bn ? "বিজ্ঞাপন" : "ADVERTISEMENT"}</span>
              <div className="insight-ad-mark" aria-hidden="true">AD</div>
              <h2>{bn ? "বিজ্ঞাপনের স্থান" : "Advertisement space"}</h2>
              <p>{bn ? "প্রাসঙ্গিক ব্র্যান্ড ও প্রতিষ্ঠানের জন্য সংরক্ষিত বিজ্ঞাপন স্থান।" : "A reserved placement for relevant brands and organisations."}</p>
            </section>

            <section className="insight-article-sidebar-list" aria-labelledby="insight-sidebar-list-title">
              <div className="insight-sidebar-section-heading">
                <span className="insight-sidebar-eyebrow">{bn ? "আরও পড়ুন" : "KEEP READING"}</span>
                <h2 id="insight-sidebar-list-title">{bn ? "সাম্প্রতিক বিশ্লেষণ" : "Recent insights"}</h2>
              </div>
              {sidebarArticles.length > 0 ? (
                <div className="insight-sidebar-posts">
                  {sidebarArticles.map((item) => {
                    const itemDate = item.published_at ? new Date(item.published_at) : null;
                    const itemImage = articleImage(item);
                    return (
                      <Link className="insight-sidebar-post" href={"/" + locale + "/insights/" + item.slug} key={item.id}>
                        {itemImage ? (
                          <span className="insight-sidebar-post-image">
                            <Image src={itemImage} alt="" width={120} height={90} unoptimized />
                          </span>
                        ) : (
                          <span className="insight-sidebar-post-image insight-sidebar-post-placeholder">LL</span>
                        )}
                        <span className="insight-sidebar-post-copy">
                          <span className="insight-sidebar-post-category">{articleCategory(item, bn)}</span>
                          <strong>{item.title}</strong>
                          {itemDate && <time dateTime={item.published_at ?? undefined}>{itemDate.toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric" })}</time>}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <p className="insight-sidebar-empty">{bn ? "নতুন বিশ্লেষণ শিগগির প্রকাশিত হবে।" : "More articles will appear here as they are published."}</p>
              )}
              <Link className="insight-sidebar-all-link" href={"/" + locale + "/insights"}>
                {bn ? "সব বিশ্লেষণ দেখুন" : "View all insights"} <span aria-hidden="true">→</span>
              </Link>
            </section>
          </aside>
        </div>
      </article>

      <section className="insight-article-related" aria-labelledby="insight-related-title">
        <div className="insight-related-heading">
          <div>
            <span className="section-index">{bn ? "প্রকাশনা" : "THE JOURNAL"}</span>
            <h2 id="insight-related-title">{bn ? "আরও বিশ্লেষণ" : "More insights"}</h2>
          </div>
          <Link href={"/" + locale + "/insights"}>{bn ? "সব দেখুন" : "View all"} <span aria-hidden="true">→</span></Link>
        </div>

        {bottomArticles.length > 0 ? (
          <div className="insight-related-grid">
            {bottomArticles.map((item) => {
              const itemImage = articleImage(item);
              const itemDate = item.published_at ? new Date(item.published_at) : null;
              return (
                <article className="insight-related-card" key={item.id}>
                  <Link className="insight-related-image" href={"/" + locale + "/insights/" + item.slug}>
                    {itemImage ? (
                      <Image src={itemImage} alt={String(item.metadata?.cover_image_alt ?? item.title)} width={720} height={450} sizes="(max-width: 700px) 100vw, (max-width: 1000px) 50vw, 33vw" unoptimized />
                    ) : (
                      <span className="insight-related-image-placeholder">LL</span>
                    )}
                  </Link>
                  <div className="insight-related-card-copy">
                    <div className="insight-related-meta">
                      <span>{articleCategory(item, bn)}</span>
                      {itemDate && <time dateTime={item.published_at ?? undefined}>{itemDate.toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric" })}</time>}
                    </div>
                    <h3><Link href={"/" + locale + "/insights/" + item.slug}>{item.title}</Link></h3>
                    {item.excerpt && <p>{item.excerpt}</p>}
                    <Link className="insight-related-read" href={"/" + locale + "/insights/" + item.slug}>
                      {bn ? "সম্পূর্ণ পড়ুন" : "Read article"} <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="insight-related-empty">
            {bn ? "নতুন প্রকাশনা যুক্ত হলে এখানে দেখা যাবে।" : "More published insights will appear here as they become available."}
          </p>
        )}
      </section>
    </div>
  );
}
