"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Capability = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  published_at: string | null;
  metadata: Record<string, unknown> | null;
};

export default function PublishedLLCureArticle({ locale, slug }: { locale: Locale; slug: string }) {
  const bn = locale === "bn";
  const [entry, setEntry] = useState<Capability | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest<{ data: Capability[] }>(
      "/api/v1/public/content?type=specialist_capability&locale=" + locale + "&slug=" + encodeURIComponent(slug),
    )
      .then((result) => { if (active) setEntry(result.data[0] ?? null); })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : "Capability could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [locale, slug]);

  if (loading) {
    return <section className="section-block"><div className="insights-loading">{bn ? "বিস্তারিত লোড হচ্ছে…" : "Loading capability…"}</div></section>;
  }

  if (error || !entry) {
    return (
      <section className="section-block">
        <div className="published-empty">
          <strong>{bn ? "তথ্যটি পাওয়া যায়নি" : "Capability not found"}</strong>
          <p>{bn ? "তথ্যটি আর প্রকাশিত নেই অথবা ঠিকানাটি ভুল।" : "This capability may have been unpublished or the address is incorrect."}</p>
          <Link className="text-link" href={"/" + locale + "/ll-cure"}>← {bn ? "সব সক্ষমতা" : "All LL-CURE capabilities"}</Link>
        </div>
      </section>
    );
  }

  const metadata = entry.metadata ?? {};
  const image = typeof metadata.cover_image === "string" ? metadata.cover_image : "";
  const category = String(metadata.category ?? (bn ? "বিশেষায়িত সক্ষমতা" : "Specialist capability"));
  const date = entry.published_at ? new Date(entry.published_at) : null;

  return (
    <article className="insight-article ll-cure-article">
      <div className="insight-article-back"><Link href={"/" + locale + "/ll-cure"}>← {bn ? "সব সক্ষমতা" : "Back to LL-CURE"}</Link></div>
      <header className="insight-article-header">
        <span className="section-index">{bn ? "সক্ষমতা / LL-CURE" : "CAPABILITIES / LL-CURE"}</span>
        <div className="insight-blog-meta">
          <span>{category}</span>
          {date && <time dateTime={entry.published_at ?? undefined}>{date.toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric" })}</time>}
        </div>
        <h1>{entry.title}</h1>
        {entry.excerpt && <p className="insight-article-excerpt">{entry.excerpt}</p>}
      </header>
      {image && (
        <div className="insight-article-cover ll-cure-article-cover">
          <Image src={image} alt={String(metadata.cover_image_alt ?? entry.title)} width={1440} height={880} sizes="(max-width: 1000px) 100vw, 1200px" priority unoptimized />
        </div>
      )}
      <div className="ll-cure-detail-content rich-content-rendered" dangerouslySetInnerHTML={{ __html: entry.body ?? "" }} />
      <footer className="insight-article-bottom">
        <span>{bn ? "গবেষণা ও কৌশলগত সক্ষমতা" : "Research-led specialist capabilities"}</span>
        <Link href={"/" + locale + "/ll-cure"}>{bn ? "সব সক্ষমতা দেখুন" : "Explore all capabilities"} →</Link>
      </footer>
    </article>
  );
}
