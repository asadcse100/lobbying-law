"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type PracticeArea = { title: string; description: string; pillars: string[] };
type Entry = { id: number; title: string; excerpt: string | null; metadata: Record<string, unknown> | null };

export default function PracticeAreaDirectory({ locale, fallback }: { locale: Locale; fallback: PracticeArea[] }) {
  const [areas, setAreas] = useState<PracticeArea[]>(fallback);
  useEffect(() => {
    let active = true;
    apiRequest<{ data: Entry[] }>("/api/v1/public/content?type=practice_area&locale=" + locale)
      .then(({ data }) => {
        if (!active || data.length === 0) return;
        const mapped = data.map((entry) => {
          const meta = entry.metadata ?? {};
          const rawPillars = Array.isArray(meta.pillars) ? meta.pillars : [];
          const pillars = rawPillars.filter((value): value is string =>
            typeof value === "string" && ["Mediation", "Lobbying", "Legal"].includes(value)
          );
          return { title: entry.title, description: entry.excerpt ?? "", pillars };
        }).filter((entry) => entry.title && entry.description);
        if (mapped.length && active) setAreas(mapped);
      })
      .catch(() => { /* brochure-backed fallback remains visible */ });
    return () => { active = false; };
  }, [locale]);
  return <div className="practice-area-grid">
    {areas.map((area, index) => (
      <article className="practice-area-card" key={area.title}>
        <div className="practice-area-top"><span>{String(index + 1).padStart(2, "0")}</span><span className="practice-area-mark">L&amp;L</span></div>
        <h3>{area.title}</h3>
        <p>{area.description}</p>
        <div className="practice-tags">{area.pillars.map((pillar) => <span className={"practice-tag practice-tag-" + pillar.toLowerCase()} key={pillar}>{pillar}</span>)}</div>
      </article>
    ))}
  </div>;
}
