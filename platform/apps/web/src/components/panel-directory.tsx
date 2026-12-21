"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type PanelMember = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  published_at: string | null;
  metadata: Record<string, unknown> | null;
};

function panelNumber(member: PanelMember): number {
  const value = Number(member.metadata?.panel_number ?? 1);
  return Number.isInteger(value) && value >= 1 && value <= 99 ? value : 1;
}

function plainText(value: string | null | undefined): string {
  return (value ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}

function initials(name: string): string {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => Array.from(part)[0] ?? "").join("").toUpperCase();
}

function safePhoto(value: unknown): string {
  if (typeof value !== "string") return "";
  const url = value.trim();
  if ((url.startsWith("/") && !url.startsWith("//") && !url.includes("\\")) || url.startsWith("https://")) return url;
  return "";
}

function safeLinkedIn(value: unknown): string {
  if (typeof value !== "string") return "";
  const url = value.trim();
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && ["linkedin.com", "www.linkedin.com"].includes(parsed.hostname.toLowerCase()) ? url : "";
  } catch {
    return "";
  }
}

export default function PanelDirectory({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [requestState, setRequestState] = useState<{
    locale: Locale;
    members: PanelMember[];
    loading: boolean;
    error: boolean;
  }>({ locale, members: [], loading: true, error: false });
  const [search, setSearch] = useState("");
  const [activePanel, setActivePanel] = useState("all");

  useEffect(() => {
    let active = true;
    apiRequest<{ data: PanelMember[] }>("/api/v1/public/content?type=panel_member&locale=" + locale)
      .then((result) => {
        if (active) setRequestState({ locale, members: result.data, loading: false, error: false });
      })
      .catch(() => {
        if (active) setRequestState({ locale, members: [], loading: false, error: true });
      });
    return () => { active = false; };
  }, [locale]);

  const loading = requestState.locale !== locale || requestState.loading;
  const error = requestState.locale === locale && requestState.error;
  const members = requestState.locale === locale ? requestState.members : [];

  const panelNumbers = useMemo(
    () => Array.from(new Set(members.map(panelNumber))).sort((a, b) => a - b),
    [members],
  );

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase(locale === "bn" ? "bn-BD" : "en-GB");
    return members.filter((member) => {
      if (activePanel !== "all" && panelNumber(member) !== Number(activePanel)) return false;
      if (!query) return true;
      const position = String(member.metadata?.position ?? "");
      const searchable = [member.title, position, member.excerpt ?? "", plainText(member.body)].join(" ").toLocaleLowerCase(locale === "bn" ? "bn-BD" : "en-GB");
      return searchable.includes(query);
    });
  }, [activePanel, locale, members, search]);

  const groupedMembers = useMemo(() => {
    const groups = new Map<number, PanelMember[]>();
    for (const member of filteredMembers) {
      const number = panelNumber(member);
      const list = groups.get(number) ?? [];
      list.push(member);
      groups.set(number, list);
    }
    return Array.from(groups.entries())
      .sort(([a], [b]) => a - b)
      .map(([number, entries]) => ({
        number,
        entries: entries.slice().sort((a, b) => {
          const order = Number(a.metadata?.display_order ?? 0) - Number(b.metadata?.display_order ?? 0);
          return order || a.title.localeCompare(b.title, locale === "bn" ? "bn" : "en");
        }),
      }));
  }, [filteredMembers, locale]);

  const labels = {
    roster: bn ? "প্যানেল সদস্য তালিকা" : "Panel directory",
    intro: bn ? "প্রকাশিত সদস্যদের প্রোফাইল" : "Published member profiles",
    search: bn ? "নাম, পদবি বা দক্ষতা দিয়ে খুঁজুন" : "Search by name, position or expertise",
    all: bn ? "সব প্যানেল" : "All panels",
    members: bn ? "সদস্য" : "Members",
    panels: bn ? "প্যানেল" : "Panels",
    criteria: bn ? "যাচাইয়ের মানদণ্ড" : "Review criteria",
    noResults: bn ? "কোনো সদস্য পাওয়া যায়নি" : "No members match your search",
    noResultsSub: bn ? "অন্য নাম বা প্যানেল নির্বাচন করে আবার চেষ্টা করুন।" : "Try another name or choose a different panel.",
    noMembers: bn ? "প্যানেল তালিকা প্রস্তুত করা হচ্ছে" : "The panel directory is being prepared",
    noMembersSub: bn ? "অনুমোদিত সদস্যদের তথ্য Admin Panel → CMS & Content থেকে প্রকাশিত হলে এখানে দেখা যাবে।" : "Approved member profiles will appear here after they are published through Admin Panel → CMS & Content.",
    unavailable: bn ? "এই মুহূর্তে প্যানেল তালিকা লোড করা যাচ্ছে না। পরে আবার চেষ্টা করুন।" : "The panel directory is temporarily unavailable. Please try again later.",
    viewProfile: bn ? "প্রোফাইল দেখুন" : "View profile",
    hideProfile: bn ? "প্রোফাইল বন্ধ করুন" : "Hide profile",
    linkedin: bn ? "LinkedIn প্রোফাইল" : "LinkedIn profile",
    appointmentTitle: bn ? "নিয়োগ ও অংশগ্রহণ" : "Appointment and participation",
    appointmentText: bn
      ? "ওয়েবসাইটে প্রোফাইল প্রকাশিত হওয়া কোনো নির্দিষ্ট বিরোধে Mediator হিসেবে নিয়োগের নিশ্চয়তা নয়। প্রতিটি নিয়োগ সংশ্লিষ্ট যোগ্যতা, স্বার্থের সংঘাত, প্রাপ্যতা, প্রযোজ্য বিধিমালা এবং পক্ষসমূহের প্রয়োজনীয় সম্মতির ভিত্তিতে বিবেচিত হবে।"
      : "Publication of a profile does not guarantee appointment to a particular dispute. Each appointment remains subject to suitability, conflict checks, availability, applicable rules and the required consent of the parties.",
  };

  return (
    <div className="panel-directory">
      <div className="panel-directory-toolbar">
        <div className="panel-directory-summary">
          <span className="section-index">01 / {labels.roster.toUpperCase()}</span>
          <h2>{labels.intro}</h2>
          <p>{bn ? "প্যানেলভিত্তিক সদস্যদের পরিচিতি, পেশাগত অবস্থান ও প্রকাশিত তথ্য দেখুন।" : "Explore member profiles, professional positions and published information by panel."}</p>
        </div>
        <div className="panel-directory-stats" aria-live="polite">
          <div><strong>{loading ? "—" : members.length}</strong><span>{labels.members}</span></div>
          <div><strong>{loading ? "—" : panelNumbers.length}</strong><span>{labels.panels}</span></div>
          <div><strong>04</strong><span>{labels.criteria}</span></div>
        </div>
      </div>

      {!loading && !error && members.length > 0 && (
        <div className="panel-directory-controls">
          <label className="panel-directory-search">
            <span className="panel-directory-sr-only">{labels.search}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={labels.search} />
            {search && <button type="button" onClick={() => setSearch("")} aria-label={bn ? "অনুসন্ধান মুছুন" : "Clear search"}>×</button>}
          </label>
          <div className="panel-directory-filters" role="group" aria-label={bn ? "প্যানেল নির্বাচন" : "Filter by panel"}>
            <button type="button" className={activePanel === "all" ? "is-active" : ""} aria-pressed={activePanel === "all"} onClick={() => setActivePanel("all")}>{labels.all}</button>
            {panelNumbers.map((number) => (
              <button type="button" key={number} className={activePanel === String(number) ? "is-active" : ""} aria-pressed={activePanel === String(number)} onClick={() => setActivePanel(String(number))}>Panel -{number}</button>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="panel-directory-state" aria-live="polite"><span className="panel-directory-loader" /><strong>{bn ? "প্যানেল সদস্যদের তথ্য লোড হচ্ছে…" : "Loading panel profiles…"}</strong></div>
      ) : error ? (
        <div className="panel-directory-state" role="status"><strong>{labels.unavailable}</strong></div>
      ) : members.length === 0 ? (
        <div className="panel-directory-empty">
          <span className="panel-empty-mark">ADR</span>
          <div><span className="section-index">MEDIATION / PANEL ROSTER</span><h3>{labels.noMembers}</h3><p>{labels.noMembersSub}</p></div>
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="panel-directory-state"><strong>{labels.noResults}</strong><p>{labels.noResultsSub}</p></div>
      ) : (
        <div className="panel-directory-groups">
          {groupedMembers.map(({ number, entries }) => (
            <section className="panel-directory-group" key={number}>
              <div className="panel-directory-group-heading">
                <div><span className="section-index">{String(number).padStart(2, "0")} / ADR PANEL</span><h3>Panel -{number}</h3></div>
                <span className="panel-member-count">{String(entries.length).padStart(2, "0")} {labels.members}</span>
              </div>
              <div className="panel-directory-grid">
                {entries.map((member) => {
                  const position = typeof member.metadata?.position === "string" ? member.metadata.position.trim() : "";
                  const photo = safePhoto(member.metadata?.photo_url);
                  const linkedin = safeLinkedIn(member.metadata?.linkedin_url);
                  const hasBio = Boolean(plainText(member.body));
                  return (
                    <article className="panel-member-card" key={member.id}>
                      <div className="panel-member-topline"><span>LLCA / MEDIATION</span><span>#{String(member.metadata?.display_order ?? member.id).padStart(2, "0")}</span></div>
                      <div className="panel-member-main">
                        <div className="panel-member-portrait">
                          {photo ? <Image src={photo} alt={member.title} width={180} height={200} unoptimized /> : <span>{initials(member.title) || "LL"}</span>}
                        </div>
                        <div className="panel-member-identity">
                          <span className="panel-member-panel-label">PANEL -{number}</span>
                          <h4>{member.title}</h4>
                          {position && <p className="panel-member-position">{position}</p>}
                          {member.excerpt && <p className="panel-member-excerpt">{member.excerpt}</p>}
                          {linkedin && <a className="panel-member-linkedin" href={linkedin} target="_blank" rel="noopener noreferrer">{labels.linkedin}<span aria-hidden="true">↗</span></a>}
                        </div>
                      </div>
                      {hasBio && <details className="panel-member-bio">
                        <summary><span>{labels.viewProfile}</span><b aria-hidden="true">+</b></summary>
                        <div className="panel-member-bio-content rich-content-rendered" dangerouslySetInnerHTML={{ __html: member.body ?? "" }} />
                      </details>}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      <aside className="panel-appointment-note">
        <span className="panel-note-symbol">i</span>
        <div><h3>{labels.appointmentTitle}</h3><p>{labels.appointmentText}</p></div>
      </aside>
    </div>
  );
}
