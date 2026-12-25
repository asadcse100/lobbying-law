"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";
import {
  resourceContentType,
  resourceImage,
  safeResourceUrl,
  videoEmbedUrl,
  RESOURCE_CATEGORIES,
  type ResourceCategory,
  type ResourceEntry,
} from "@/lib/resource-config";

function isDirectVideo(value: string): boolean {
  return /\.(?:mp4|webm|ogg)(?:$|\?)/i.test(value);
}

export default function ResourceEntryDetail({ locale, category, slug }: { locale: Locale; category: ResourceCategory; slug: string }) {
  const bn = locale === "bn";
  const collection = RESOURCE_CATEGORIES[category];
  const [entry, setEntry] = useState<ResourceEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const type = resourceContentType(category);
    apiRequest<{ data: ResourceEntry[] }>(
      "/api/v1/public/content?type=" + type + "&locale=" + locale + "&slug=" + encodeURIComponent(slug)
    )
      .then((result) => { if (active) setEntry(result.data[0] ?? null); })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : "Resource could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [category, locale, slug]);

  const collectionUrl = "/" + locale + "/resources/" + category;
  if (loading) {
    return <section className="section-block"><div className="resource-library-state">{bn ? "রিসোর্স লোড হচ্ছে…" : "Loading resource…"}</div></section>;
  }
  if (error || !entry) {
    return (
      <section className="section-block">
        <div className="resource-library-empty">
          <strong>{bn ? "রিসোর্সটি পাওয়া যায়নি" : "Resource not found"}</strong>
          <p>{bn ? "কনটেন্টটি আর প্রকাশিত নেই অথবা ঠিকানা ভুল।" : "This item may have been unpublished or the address is incorrect."}</p>
          <Link className="text-link" href={collectionUrl}>← {bn ? "সংগ্রহে ফিরে যান" : "Back to collection"}</Link>
        </div>
      </section>
    );
  }

  const metadata = entry.metadata ?? {};
  const image = resourceImage(entry);
  const video = safeResourceUrl(metadata.video_url ?? metadata.youtube_url ?? metadata.embed_url);
  const embed = videoEmbedUrl(video);
  const download = safeResourceUrl(metadata.download_url ?? metadata.file_url ?? metadata.link_url);
  const date = entry.published_at ? new Date(entry.published_at) : null;
  const format = String(metadata.format ?? (category === "ebooks" ? "Digital publication" : category === "videos" ? "Video" : category === "photos" ? "Photograph" : "Research brief"));
  const showVideo = category === "videos" && Boolean(video);

  return (
    <div className="resource-entry-wrap">
      <div className="resource-entry-back">
        <Link className="button button-outline" href={collectionUrl}>← {bn ? "সংগ্রহে ফিরে যান" : "Back to collection"}</Link>
      </div>

      <article className="resource-entry-article">
        <header className="resource-entry-header">
          <span className="section-index">{collection.eyebrow}</span>
          <div className="resource-entry-meta">
            <span>{String(metadata.category ?? (bn ? collection.titleBn : collection.title))}</span>
            {date && <time dateTime={entry.published_at ?? undefined}>{date.toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric" })}</time>}
          </div>
          <h1>{entry.title}</h1>
          {entry.excerpt && <p>{entry.excerpt}</p>}
        </header>

        {showVideo ? (
          <div className="resource-entry-video">
            {embed ? (
              <iframe
                src={embed}
                title={entry.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : isDirectVideo(video) ? (
              <video controls preload="metadata" playsInline src={video}>
                {bn ? "আপনার ব্রাউজার ভিডিওটি চালাতে পারছে না।" : "Your browser does not support this video."}
              </video>
            ) : (
              <div className="resource-entry-video-link">
                <span aria-hidden="true">▶</span>
                <a href={video} target="_blank" rel="noopener noreferrer">{bn ? "ভিডিওটি খুলুন" : "Open video"} ↗</a>
              </div>
            )}
          </div>
        ) : image ? (
          <figure className={"resource-entry-cover resource-entry-cover-" + category}>
            <Image src={image} alt={String(metadata.cover_image_alt ?? entry.title)} width={1440} height={900} priority unoptimized />
          </figure>
        ) : null}

        <div className="resource-entry-content-layout">
          <main className="resource-entry-main">
            {entry.body && <div className="resource-entry-body rich-content-rendered" dangerouslySetInnerHTML={{ __html: entry.body }} />}
            {!entry.body && entry.excerpt && <p className="resource-entry-body">{entry.excerpt}</p>}
            {download && (
              <div className="resource-download-panel">
                <div>
                  <span className="section-index">{bn ? "ডাউনলোড / রিডিং" : "DOWNLOAD / READING"}</span>
                  <strong>{bn ? "সম্পূর্ণ ফাইল সংগ্রহ করুন" : "Access the complete resource"}</strong>
                  <p>{bn ? "ফাইলটি নতুন ট্যাবে খুলবে।" : "The file will open in a new tab."}</p>
                </div>
                <a className="button" href={download} target={download.startsWith("https://") ? "_blank" : undefined} rel={download.startsWith("https://") ? "noopener noreferrer" : undefined}>
                  {bn ? "ফাইল খুলুন / ডাউনলোড" : category === "ebooks" ? "Download e-book" : "Open / download"} <span aria-hidden="true">↗</span>
                </a>
              </div>
            )}
          </main>
          <aside className="resource-entry-sidebar">
            <span className="section-index">{bn ? "রিসোর্সের তথ্য" : "RESOURCE DETAILS"}</span>
            <strong>{bn ? collection.titleBn : collection.title}</strong>
            <div><span>{bn ? "ফরম্যাট" : "Format"}</span><b>{format}</b></div>
            {date && <div><span>{bn ? "প্রকাশের তারিখ" : "Published"}</span><b>{date.toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric" })}</b></div>}
            <Link className="resource-sidebar-all" href={collectionUrl}>{bn ? "সব কনটেন্ট দেখুন" : "View all in this collection"} →</Link>
          </aside>
        </div>
      </article>
    </div>
  );
}
