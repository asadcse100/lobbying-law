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

export default function PublishedInsightArticle({ locale, slug }: { locale: Locale; slug: string }) {
  const bn = locale === "bn";
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest<{ data: Article[] }>(
      "/api/v1/public/content?type=insight&locale=" + locale + "&slug=" + encodeURIComponent(slug)
    )
      .then((result) => { if (active) setArticle(result.data[0] ?? null); })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Article could not be loaded.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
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
  const image = typeof meta.cover_image === "string" ? meta.cover_image : "";
  const category = String(meta.category ?? (bn ? "বিশ্লেষণ" : "Insights"));
  const author = String(meta.author ?? "Lobbying and The Law");
  const readTime = Number(meta.read_time ?? 5);
  const date = article.published_at ? new Date(article.published_at) : null;

  return (
    <div className="inner-page legal-notice-page insight-article-page">
      <section className="hero-section insight-article-hero">
        <div className="hero-copy insight-article-hero-copy">
          <div className="insight-article-back">
            <Link href={"/" + locale + "/insights"}>← {bn ? "সব প্রকাশনা" : "Back to insights"}</Link>
          </div>
          <span className="eyebrow insight-article-eyebrow">{bn ? "প্রকাশনা / বিশ্লেষণ" : "THE JOURNAL / INSIGHTS"}</span>
          <div className="insight-blog-meta insight-article-meta">
            <span>{category}</span>
            {date && (
              <time dateTime={article.published_at ?? undefined}>
                {date.toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric" })}
              </time>
            )}
          </div>
          <h1>{article.title}</h1>
          {article.excerpt && <p className="hero-intro insight-article-excerpt">{article.excerpt}</p>}
          <div className="insight-article-byline">
            <span>{author}</span>
            <span>{readTime} {bn ? "মিনিট" : "min read"}</span>
          </div>
        </div>

        <div className="home-hero-visual insight-article-hero-visual">
          {image ? (
            <Image
              src={image}
              alt={String(meta.cover_image_alt ?? article.title)}
              width={1440}
              height={1100}
              sizes="(max-width: 850px) 100vw, 50vw"
              priority
              unoptimized
            />
          ) : (
            <div className="insight-article-hero-placeholder" aria-hidden="true">
              <span>LL</span>
              <small>{category}</small>
            </div>
          )}
          <div className="home-hero-seal">LL<small>INSIGHTS</small></div>
          <div className="home-hero-caption">
            <span>THE JOURNAL</span>
            <strong>{category.toUpperCase()}</strong>
          </div>
        </div>
      </section>

      <section className="section-block legal-document rich-content-rendered insight-article-document">
        <div className="insight-article-body" dangerouslySetInnerHTML={{ __html: article.body ?? "" }} />
        <footer className="insight-article-bottom">
          <span>{bn ? "আরও বিশ্লেষণ" : "More perspectives"}</span>
          <Link href={"/" + locale + "/insights"}>{bn ? "সব প্রবন্ধ দেখুন" : "Explore all articles"} →</Link>
        </footer>
      </section>
    </div>
  );
}
