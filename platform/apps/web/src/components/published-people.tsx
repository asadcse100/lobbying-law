"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";
import PeopleAvatar from "@/components/people-avatar";

type Person = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  metadata: Record<string, unknown> | null;
};

export default function PublishedPeople({
  locale,
  type,
  emptyTitle,
  emptyDescription,
}: {
  locale: Locale;
  type: "board_member" | "team_member";
  emptyTitle: string;
  emptyDescription: string;
}) {
  const [entries, setEntries] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [active, setActive] = useState<Person | null>(null);
  const bn = locale === "bn";

  useEffect(() => {
    let mounted = true;
    apiRequest<{ data: Person[] }>("/api/v1/public/content?type=" + type + "&locale=" + locale)
      .then((result) => { if (mounted) setEntries(result.data); })
      .catch((caught) => { if (mounted) setError(caught instanceof Error ? caught.message : "Profiles could not be loaded."); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [locale, type]);

  useEffect(() => {
    if (!active) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setActive(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active]);

  if (loading) return <div className="published-empty" aria-live="polite">{bn ? "প্রোফাইল লোড হচ্ছে…" : "Loading profiles…"}</div>;
  if (error) return <div className="published-empty" role="status">{bn ? "এই মুহূর্তে প্রোফাইল লোড করা যাচ্ছে না।" : "Profiles are temporarily unavailable."}</div>;
  if (!entries.length) return <div className="published-empty"><strong>{emptyTitle}</strong><p>{emptyDescription}</p></div>;

  const visibleEntries = [...entries].sort((a, b) =>
    Number(a.metadata?.display_order ?? 0) - Number(b.metadata?.display_order ?? 0)
    || a.title.localeCompare(b.title)
  );

  return (
    <>
      <div className="people-card-grid">
        {visibleEntries.map((entry) => {
          const meta = entry.metadata ?? {};
          const position = String(meta.position ?? meta.designation ?? meta.role ?? "");
          const photo = typeof meta.photo_url === "string" ? meta.photo_url : "";
          const linkedin = typeof meta.linkedin_url === "string" ? meta.linkedin_url : "";
          const hasProfile = Boolean(entry.excerpt || entry.body);

          return (
            <article className="people-card" key={entry.id}>
              <div className="people-card-top">
                <PeopleAvatar name={entry.title} src={photo || undefined} unoptimized />
                {linkedin && (
                  <a
                    className="people-linkedin"
                    href={linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={bn ? entry.title + " এর LinkedIn প্রোফাইল" : entry.title + " on LinkedIn"}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5.2 8.4H2.5V21h2.7V8.4ZM3.85 2.5a1.58 1.58 0 1 0 0 3.16 1.58 1.58 0 0 0 0-3.16ZM21.5 13.75c0-3.8-2.03-5.57-4.75-5.57a4.1 4.1 0 0 0-3.7 2.04V8.4h-2.7V21h2.7v-6.22c0-1.64.31-3.23 2.35-3.23 2.01 0 2.03 1.87 2.03 3.34V21h2.7l1.37-7.25Z" />
                    </svg>
                  </a>
                )}
              </div>
              <div className="people-card-copy">
                <h3>{entry.title}</h3>
                {position && <p className="people-card-position">{position}</p>}
                {entry.excerpt && <p className="people-card-bio">{entry.excerpt}</p>}
                {hasProfile && (
                  <button type="button" className="people-card-read" onClick={() => setActive(entry)}>
                    {bn ? "সম্পূর্ণ প্রোফাইল দেখুন" : "Read full profile"} <span aria-hidden="true">→</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {active && (
        <div
          className="people-profile-overlay"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setActive(null);
          }}
        >
          <section className="people-profile-dialog" role="dialog" aria-modal="true" aria-labelledby="people-profile-title">
            <button
              type="button"
              className="people-profile-close"
              onClick={() => setActive(null)}
              aria-label={bn ? "বন্ধ করুন" : "Close profile"}
            >
              ×
            </button>
            <span className="section-index">
              {type === "board_member" ? (bn ? "পরিচালনা পর্ষদ" : "BOARD OF DIRECTORS") : (bn ? "পেশাগত টিম" : "PROFESSIONAL TEAM")}
            </span>
            <h2 id="people-profile-title">{active.title}</h2>
            {typeof active.metadata?.position === "string" && <p className="people-profile-position">{active.metadata.position}</p>}
            {active.excerpt && <p className="people-profile-excerpt">{active.excerpt}</p>}
            {active.body && <div className="people-profile-body rich-content-rendered" dangerouslySetInnerHTML={{ __html: active.body }} />}
            {typeof active.metadata?.linkedin_url === "string" && (
              <a className="people-profile-linkedin" href={active.metadata.linkedin_url} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
            )}
          </section>
        </div>
      )}
    </>
  );
}
