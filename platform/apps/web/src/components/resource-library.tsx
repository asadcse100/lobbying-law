"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";
import {
  resourceContentType,
  resourceImage,
  resourceMatchesCategory,
  RESOURCE_CATEGORIES,
  type ResourceCategory,
  type ResourceEntry,
} from "@/lib/resource-config";

export default function ResourceLibrary({ locale, category }: { locale: Locale; category: ResourceCategory }) {
  const bn = locale === "bn";
  const collection = RESOURCE_CATEGORIES[category];
  const [entries, setEntries] = useState<ResourceEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const type = resourceContentType(category);
    apiRequest<{ data: ResourceEntry[] }>("/api/v1/public/content?type=" + type + "&locale=" + locale)
      .then((result) => { if (active) setEntries(result.data); })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : "Resources could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [category, locale]);

  const visibleEntries = useMemo(() => {
    return entries
      .filter((entry) => resourceMatchesCategory(entry, category))
      .sort((a, b) => {
        const orderA = Number(a.metadata?.display_order ?? 9999);
        const orderB = Number(b.metadata?.display_order ?? 9999);
        if (orderA !== orderB) return orderA - orderB;
        return String(b.published_at ?? "").localeCompare(String(a.published_at ?? ""));
      });
  }, [entries, category]);

  if (loading) {
    return <div className="resource-library-state" aria-live="polite">{bn ? "কনটেন্ট লোড হচ্ছে…" : "Loading the collection…"}</div>;
  }
  if (error) {
    return <div className="resource-library-state" role="status">{bn ? "এই মুহূর্তে কনটেন্ট লোড করা যাচ্ছে না।" : "This collection is temporarily unavailable."}</div>;
  }
  if (visibleEntries.length === 0) {
    return (
      <div className="resource-library-empty">
        <span className="resource-library-empty-mark" aria-hidden="true">{collection.mark}</span>
        <strong>{bn ? collection.emptyTitleBn : collection.emptyTitle}</strong>
        <p>{bn ? collection.emptyDescriptionBn : collection.emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="resource-library-grid">
      {visibleEntries.map((entry) => {
        const metadata = entry.metadata ?? {};
        const image = resourceImage(entry);
        const categoryLabel = String(metadata.category ?? (bn ? "প্রকাশিত কনটেন্ট" : collection.eyebrow));
        const date = entry.published_at ? new Date(entry.published_at) : null;
        const href = "/" + locale + "/resources/" + category + "/" + entry.slug;
        return (
          <article className="resource-library-card" key={entry.id}>
            <Link className="resource-library-card-link" href={href}>
              <div className={"resource-library-card-media resource-library-media-" + category}>
                {image ? (
                  <Image src={image} alt={String(metadata.cover_image_alt ?? entry.title)} width={900} height={620} sizes="(max-width: 650px) 100vw, (max-width: 1050px) 50vw, 33vw" unoptimized />
                ) : (
                  <span className="resource-library-placeholder" aria-hidden="true">
                    <i>{category === "videos" ? "▶" : category === "ebooks" ? "Aa" : category === "publications" ? "§" : "LL"}</i>
                    <small>{collection.eyebrow}</small>
                  </span>
                )}
                {category === "videos" && <span className="resource-library-play" aria-hidden="true">▶</span>}
              </div>
              <div className="resource-library-card-copy">
                <div className="resource-library-card-meta">
                  <span>{categoryLabel}</span>
                  {date && <time dateTime={entry.published_at ?? undefined}>{date.toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric" })}</time>}
                </div>
                <h3>{entry.title}</h3>
                {entry.excerpt && <p>{entry.excerpt}</p>}
                <span className="resource-library-card-read">{bn ? "বিস্তারিত দেখুন" : "View details"} <b aria-hidden="true">→</b></span>
              </div>
            </Link>
          </article>
        );
      })}
    </div>
  );
}
