"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type ContentEntry = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  published_at: string | null;
  metadata: Record<string, unknown> | null;
};

export default function PublishedContent({
  locale,
  type,
  emptyTitle,
  emptyDescription,
}: {
  locale: Locale;
  type: "insight" | "faq" | "announcement" | "specialist_capability" | "practice_area" | "case_study" | "credential" | "resource" | "publication" | "career" | "governance" | "panel_member" | "board_member" | "team_member" | "mission_value";
  emptyTitle: string;
  emptyDescription: string;
}) {
  const [entries, setEntries] = useState<ContentEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest<{ data: ContentEntry[] }>(`/api/v1/public/content?type=${type}&locale=${locale}`)
      .then((result) => { if (active) setEntries(result.data); })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : "Content could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [locale, type]);

  if (loading) return <div className="published-empty" aria-live="polite">{locale === "bn" ? "কনটেন্ট লোড হচ্ছে…" : "Loading published content…"}</div>;
  if (error) return <div className="published-empty" role="status">{locale === "bn" ? "এই মুহূর্তে কনটেন্ট লোড করা যাচ্ছে না।" : "Published content is temporarily unavailable."}</div>;
  if (entries.length === 0) return <div className="published-empty"><strong>{emptyTitle}</strong><p>{emptyDescription}</p></div>;

  return <div className="published-content-grid">
    {entries.map((entry) => (
      <article className="published-content-card" key={entry.id}>
        {(() => {
          const candidate = entry.metadata?.photo_url ?? entry.metadata?.cover_image;
          const imageUrl = typeof candidate === "string" ? candidate.trim() : "";
          const safeImage = (imageUrl.startsWith("/") && !imageUrl.startsWith("//") && !imageUrl.includes("\\"))
            || imageUrl.startsWith("https://");
          return safeImage ? <Image className="published-content-image" src={imageUrl} alt={String(entry.metadata?.cover_image_alt ?? entry.title)} width={720} height={420} unoptimized /> : null;
        })()}
        <span className="published-content-type">{entry.metadata?.category ? String(entry.metadata.category) : type.replaceAll("_", " ")}</span>
        <h3>{entry.title}</h3>
        {typeof entry.metadata?.position === "string" && entry.metadata.position.trim() && <p className="published-content-position">{entry.metadata.position}</p>}
        {entry.excerpt && <p className="published-content-excerpt">{entry.excerpt}</p>}
        {entry.body && <div className="published-content-body rich-content-rendered" dangerouslySetInnerHTML={{ __html: entry.body }} />}
        {(() => {
          const rawLink = entry.metadata?.download_url ?? entry.metadata?.link_url;
          const link = typeof rawLink === "string" ? rawLink.trim() : "";
          const safeLink = (link.startsWith("/") && !link.startsWith("//") && !link.includes("\\"))
            || (link.startsWith("https://") && !link.includes("\\"));
          return safeLink ? <a className="published-content-download" href={link} target={link.startsWith("https://") ? "_blank" : undefined} rel={link.startsWith("https://") ? "noopener noreferrer" : undefined}>{locale === "bn" ? "ডাউনলোড / বিস্তারিত" : (entry.metadata?.download_label ? String(entry.metadata.download_label) : "Download / read more")} ↗</a> : null;
        })()}
        {entry.published_at && <time dateTime={entry.published_at}>{new Date(entry.published_at).toLocaleDateString(locale === "bn" ? "bn-BD" : "en-GB")}</time>}
      </article>
    ))}
  </div>;
}
