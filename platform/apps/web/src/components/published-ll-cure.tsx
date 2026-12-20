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

export default function PublishedLLCure({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [items, setItems] = useState<Capability[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest<{ data: Capability[] }>("/api/v1/public/content?type=specialist_capability&locale=" + locale)
      .then((result) => { if (active) setItems(result.data); })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Capabilities could not be loaded.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [locale]);

  if (loading) {
    return <div className="insights-loading">{bn ? "সক্ষমতার তথ্য লোড হচ্ছে…" : "Loading specialist capabilities…"}</div>;
  }

  if (error) {
    return <div className="published-empty" role="status">
      {bn ? "এই মুহূর্তে সক্ষমতার তথ্য দেখানো যাচ্ছে না।" : "Specialist capabilities are temporarily unavailable."}
    </div>;
  }

  if (items.length === 0) {
    return <div className="published-empty">
      <strong>{bn ? "সক্ষমতার তথ্য প্রকাশের অপেক্ষায়" : "Specialist capabilities are being prepared"}</strong>
      <p>
        {bn
          ? "Admin Panel → CMS & Content → Specialist capability থেকে ছবি ও বিস্তারিত তথ্যসহ কনটেন্ট তৈরি করে Publish করুন।"
          : "Create and publish capability entries with cover images from Admin Panel → CMS & Content → Specialist capability."}
      </p>
    </div>;
  }

  const orderedItems = items.slice().sort((left, right) =>
    Number(left.metadata?.display_order ?? 9999) - Number(right.metadata?.display_order ?? 9999),
  );

  return (
    <div className="insights-blog-grid ll-cure-card-grid">
      {orderedItems.map((item) => {
        const metadata = item.metadata ?? {};
        const category = String(metadata.category ?? (bn ? "বিশেষায়িত সক্ষমতা" : "Specialist capability"));
        const image = typeof metadata.cover_image === "string" ? metadata.cover_image : "";
        const imageAlt = String(metadata.cover_image_alt ?? item.title);
        const date = item.published_at ? new Date(item.published_at) : null;
        const detailHref = "/" + locale + "/ll-cure/" + item.slug;

        return (
          <article className="insight-blog-card ll-cure-card" key={item.id}>
            <Link className="insight-blog-image" href={detailHref} aria-label={(bn ? "বিস্তারিত দেখুন: " : "View capability: ") + item.title}>
              {image
                ? <Image src={image} alt={imageAlt} width={960} height={640} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 25vw" unoptimized />
                : <span className="insight-blog-image-placeholder"><i>LL</i><small>{category}</small></span>}
              <span className="insight-blog-image-arrow">↗</span>
            </Link>
            <div className="insight-blog-copy">
              <div className="insight-blog-meta">
                <span>{category}</span>
                {date && <time dateTime={item.published_at ?? undefined}>{date.toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric" })}</time>}
              </div>
              <h3><Link href={detailHref}>{item.title}</Link></h3>
              {item.excerpt && <p>{item.excerpt}</p>}
              <Link className="insight-blog-read" href={detailHref}>
                {bn ? "বিস্তারিত দেখুন" : "Explore capability"} <span>→</span>
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
