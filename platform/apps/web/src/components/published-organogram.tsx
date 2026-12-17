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
    return <div className="organogram-branch" key={node.id}>
      <article className="organogram-card">
        {photo && <img src={photo} alt="" className="organogram-photo" loading="lazy" />}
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

  return <div className="organogram-tree">
    <div className="organogram-root-list">{hierarchy.roots.map((node) => renderNode(node, new Set()))}</div>
  </div>;
}
