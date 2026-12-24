"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type OrganogramNode = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  metadata: Record<string, unknown> | null;
  published_at: string | null;
};

type AssistantApiResponse = {
  data: OrganogramNode[];
};

type OrganogramLoadState =
  | { status: "loading"; locale: Locale; reloadKey: number }
  | { status: "success"; locale: Locale; reloadKey: number; items: OrganogramNode[] }
  | { status: "error"; locale: Locale; reloadKey: number; message: string };

export default function PublishedOrganogram({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [reloadKey, setReloadKey] = useState(0);
  const [loadState, setLoadState] = useState<OrganogramLoadState>(() => ({
    status: "loading",
    locale,
    reloadKey: 0,
  }));

  useEffect(() => {
    let active = true;

    apiRequest<AssistantApiResponse>("/api/v1/public/content?type=organogram&locale=" + locale)
      .then((result) => {
        if (!active) return;
        if (!Array.isArray(result.data)) {
          throw new Error("The organogram response was invalid.");
        }
        setLoadState({ status: "success", locale, reloadKey, items: result.data });
      })
      .catch((caught) => {
        if (!active) return;
        setLoadState({
          status: "error",
          locale,
          reloadKey,
          message: caught instanceof Error ? caught.message : "Unable to load the company organogram.",
        });
      });

    return () => { active = false; };
  }, [locale, reloadKey]);

  const currentLoadState =
    loadState.locale === locale && loadState.reloadKey === reloadKey ? loadState : null;
  const items = currentLoadState?.status === "success" ? currentLoadState.items : [];

  const hierarchy = useMemo(() => {
    const byParent = new Map<string, OrganogramNode[]>();
    const slugs = new Set(items.map((item) => item.slug));
    const roots: OrganogramNode[] = [];

    for (const item of items) {
      const parent = String(item.metadata?.parent_slug ?? "");
      if (!parent || !slugs.has(parent) || parent === item.slug) {
        roots.push(item);
      } else {
        byParent.set(parent, [...(byParent.get(parent) ?? []), item]);
      }
    }

    const sortNodes = (nodes: OrganogramNode[]) => nodes.sort((a, b) => {
      const orderDifference =
        Number(a.metadata?.display_order ?? 0) - Number(b.metadata?.display_order ?? 0);
      return orderDifference || a.title.localeCompare(b.title);
    });

    sortNodes(roots);
    byParent.forEach(sortNodes);

    // Keep legacy or incomplete records visible instead of rendering a blank chart.
    // This also safely breaks any historical circular relationship not created by the current Admin validation.
    const visited = new Set<string>();
    const markReachable = (node: OrganogramNode) => {
      if (visited.has(node.slug)) return;
      visited.add(node.slug);
      for (const child of byParent.get(node.slug) ?? []) markReachable(child);
    };

    roots.forEach(markReachable);
    for (const item of [...items].sort((a, b) => a.title.localeCompare(b.title))) {
      if (!visited.has(item.slug)) {
        roots.push(item);
        markReachable(item);
      }
    }

    sortNodes(roots);
    return { roots, byParent };
  }, [items]);

  function renderNode(node: OrganogramNode, ancestry: Set<string>): ReactNode {
    if (ancestry.has(node.slug)) return null;

    const nextAncestry = new Set(ancestry).add(node.slug);
    const children = hierarchy.byParent.get(node.slug) ?? [];
    const photo = typeof node.metadata?.photo_url === "string" ? node.metadata.photo_url : "";
    const position = typeof node.metadata?.position === "string" ? node.metadata.position : "";
    const department = typeof node.metadata?.department === "string" ? node.metadata.department : "";
    const tierLabel = ancestry.size === 0
      ? (bn ? "পরিচালনা পর্ষদ" : "BOARD GOVERNANCE")
      : ancestry.size === 1
        ? (bn ? "নির্বাহী নেতৃত্ব" : "EXECUTIVE LEADERSHIP")
        : ancestry.size === 2
          ? (bn ? "বিভাগীয় নেতৃত্ব" : "FUNCTIONAL DEPARTMENT")
          : (bn ? "টিম ও কার্যক্রম" : "TEAMS & FUNCTIONS");

    return (
      <div className={"organogram-branch organogram-level-" + Math.min(ancestry.size, 3)} key={node.id}>
        <div className="organogram-tier-label">
          <span>{String(ancestry.size + 1).padStart(2, "0")}</span>
          {tierLabel}
        </div>
        <article className="organogram-card">
          {photo && (
            <img
              src={photo}
              alt={bn ? node.title + " এর ছবি" : node.title + " portrait"}
              className="organogram-photo"
              loading="lazy"
            />
          )}
          <div className="organogram-card-copy">
            {department && <span className="organogram-department">{department}</span>}
            <h3>{node.title}</h3>
            {position && <strong>{position}</strong>}
            {node.excerpt && <p>{node.excerpt}</p>}
            {node.body && <div className="organogram-bio rich-content-rendered" dangerouslySetInnerHTML={{ __html: node.body }} />}
          </div>
        </article>
        {children.length > 0 && (
          <div className="organogram-children">
            {children.map((child) => renderNode(child, nextAncestry))}
          </div>
        )}
      </div>
    );
  }

  if (!currentLoadState || currentLoadState.status === "loading") {
    return (
      <div className="organogram-state organogram-loading" role="status" aria-live="polite">
        <span className="organogram-loading-mark" aria-hidden="true">L&amp;L</span>
        <strong>{bn ? "অর্গানোগ্রাম লোড হচ্ছে…" : "Loading company organogram…"}</strong>
        <span>{bn ? "অনুমোদিত সাংগঠনিক তথ্য প্রস্তুত করা হচ্ছে।" : "Preparing the published organisational structure."}</span>
      </div>
    );
  }

  if (currentLoadState.status === "error") {
    return (
      <div className="organogram-state organogram-error" role="status">
        <span className="organogram-state-kicker">{bn ? "সংযোগ সমস্যা" : "CONNECTION ISSUE"}</span>
        <strong>{bn ? "অর্গানোগ্রাম লোড করা যায়নি" : "The organogram could not be loaded"}</strong>
        <p>{bn ? "সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।" : "Check the connection and try loading the organisational chart again."} <span className="organogram-error-detail">{currentLoadState.message}</span></p>
        <button type="button" onClick={() => setReloadKey((value) => value + 1)}>
          {bn ? "আবার চেষ্টা করুন" : "Try again"}
        </button>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="organogram-state organogram-empty">
        <span className="organogram-state-kicker">{bn ? "প্রকাশিত সাংগঠনিক তথ্য" : "PUBLISHED ORGANISATIONAL INFORMATION"}</span>
        <strong>{bn ? "অর্গানোগ্রাম প্রকাশের অপেক্ষায়" : "Organogram awaiting publication"}</strong>
        <p>
          {bn
            ? "Admin Panel → CMS & Content → Company Organogram থেকে অনুমোদিত node তৈরি ও Published করলে এখানে দেখা যাবে।"
            : "Approved positions will appear here after they are created and published from Admin Panel → CMS & Content → Company Organogram."}
        </p>
      </div>
    );
  }

  return (
    <div className="organogram-visual">
      <div className="organogram-visual-head">
        <div className="organogram-visual-title">
          <span>{bn ? "কোম্পানির সাংগঠনিক কাঠামো" : "CORPORATE ORGANISATIONAL CHART"}</span>
          <strong>{bn ? "নেতৃত্ব, ব্যবস্থাপনা ও রিপোর্টিং কাঠামো" : "Governance, leadership & reporting structure"}</strong>
        </div>
        <div className="organogram-position-count">
          <strong>{String(items.length).padStart(2, "0")}</strong>
          <span>{bn ? "প্রকাশিত পদ" : "PUBLISHED POSITIONS"}</span>
        </div>
      </div>
      <div className="organogram-tier-legend" aria-label={bn ? "অর্গানোগ্রাম স্তর" : "Organogram levels"}>
        <span><i className="organogram-legend-board" />{bn ? "পরিচালনা পর্ষদ" : "Board governance"}</span>
        <span><i className="organogram-legend-executive" />{bn ? "নির্বাহী নেতৃত্ব" : "Executive leadership"}</span>
        <span><i className="organogram-legend-department" />{bn ? "বিভাগসমূহ" : "Departments"}</span>
      </div>
      <div className="organogram-tree" role="group" aria-label={bn ? "প্রকাশিত সাংগঠনিক কাঠামো" : "Published organisational structure"}>
        <div className="organogram-root-list">
          {hierarchy.roots.map((node) => renderNode(node, new Set()))}
        </div>
      </div>
      <div className="organogram-visual-foot">
        <span>{bn ? "শুধু প্রকাশিত ও অনুমোদিত কাঠামো প্রদর্শিত হচ্ছে।" : "Only published organisational information is displayed."}</span>
        <span>LOBBYING AND THE LAW</span>
      </div>
    </div>
  );
}
