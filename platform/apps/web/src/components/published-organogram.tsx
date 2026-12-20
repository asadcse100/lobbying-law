"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Node = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  metadata: Record<string, unknown> | null;
  published_at: string | null;
};

export default function PublishedOrganogram({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [items, setItems] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest<{ data: Node[] }>("/api/v1/public/content?type=organogram&locale=" + locale)
      .then((result) => { if (active) setItems(result.data); })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : "Unable to load the company organogram."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [locale]);

  const hierarchy = useMemo(() => {
    const byParent = new Map<string, Node[]>();
    const slugs = new Set(items.map((item) => item.slug));
    const roots: Node[] = [];
    for (const item of items) {
      const parent = String(item.metadata?.parent_slug ?? "");
      if (!parent || !slugs.has(parent) || parent === item.slug) {
        roots.push(item);
      } else {
        byParent.set(parent, [...(byParent.get(parent) ?? []), item]);
      }
    }
    const sortNodes = (nodes: Node[]) => nodes.sort((a, b) =>
      Number(a.metadata?.display_order ?? 0) - Number(b.metadata?.display_order ?? 0) || a.title.localeCompare(b.title)
    );
    sortNodes(roots);
    byParent.forEach(sortNodes);
    return { roots, byParent };
  }, [items]);

  function renderNode(node: Node, ancestry: Set<string>): ReactNode {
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

    return <div className={`organogram-branch organogram-level-${Math.min(ancestry.size, 3)}`} key={node.id}>
      <div className="organogram-tier-label">
        <span>{String(ancestry.size + 1).padStart(2, "0")}</span>
        {tierLabel}
      </div>
      <article className="organogram-card">
        {photo && <img src={photo} alt={bn ? node.title + " এর ছবি" : node.title + " portrait"} className="organogram-photo" loading="lazy" />}
        <div className="organogram-card-copy">
          {department && <span className="organogram-department">{department}</span>}
          <h3>{node.title}</h3>
          {position && <strong>{position}</strong>}
          {node.excerpt && <p>{node.excerpt}</p>}
          {node.body && <div className="organogram-bio rich-content-rendered" dangerouslySetInnerHTML={{ __html: node.body }} />}
        </div>
      </article>
      {children.length > 0 && <div className="organogram-children">{children.map((child) => renderNode(child, nextAncestry))}</div>}
    </div>;
  }

  if (loading) return <div className="published-empty">{bn ? "অর্গানোগ্রাম লোড হচ্ছে…" : "Loading company organogram…"}</div>;
  if (error) return <div className="published-empty" role="status">{bn ? "এই মুহূর্তে অর্গানোগ্রাম লোড করা যাচ্ছে না।" : "The company organogram is temporarily unavailable."}</div>;
  if (!items.length) return <div className="published-empty"><strong>{bn ? "অর্গানোগ্রাম প্রকাশের অপেক্ষায়" : "Organogram awaiting publication"}</strong><p>{bn ? "Admin Panel → CMS & Content → Company Organogram থেকে node তৈরি করে Published করুন।" : "Create and publish nodes from Admin Panel → CMS & Content → Company Organogram."}</p></div>;

  return <div className="organogram-visual">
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
    <div className="organogram-tree">
      <div className="organogram-root-list">{hierarchy.roots.map((node) => renderNode(node, new Set()))}</div>
    </div>
    <div className="organogram-visual-foot">
      <span>{bn ? "শুধু প্রকাশিত ও অনুমোদিত কাঠামো প্রদর্শিত হচ্ছে।" : "Only published organisational information is displayed."}</span>
      <span>LOBBYING AND THE LAW</span>
    </div>
  </div>;
}
