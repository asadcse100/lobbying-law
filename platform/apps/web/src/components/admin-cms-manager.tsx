"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Entry = {
  id: number; content_type: string; locale: string; slug: string; title: string;
  excerpt: string | null; body: string | null; status: string; seo_title: string | null;
  seo_description: string | null; metadata: Record<string, unknown> | null;
};
const types = [
  ["page", "Page"], ["insight", "Insight / article"], ["faq", "FAQ"], ["announcement", "Announcement"],
  ["specialist_capability", "Specialist capability"], ["panel_member", "Conciliation panel member"],
  ["board_member", "Board profile"], ["team_member", "Team profile"], ["mission_value", "Mission / Vision / Core Value"],
] as const;
const empty = {
  content_type: "page", locale: "en", slug: "", title: "", excerpt: "", body: "",
  status: "draft", seo_title: "", seo_description: "", metadata: "{}",
};

export default function AdminCmsManager({ locale, initialType = "" }: { locale: Locale; initialType?: string }) {
  const bn = locale === "bn";
  const [items, setItems] = useState<Entry[]>([]);
  const [type, setType] = useState(initialType);
  const [form, setForm] = useState({ ...empty, content_type: initialType || empty.content_type });
  const [editing, setEditing] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const query = type ? "?type=" + encodeURIComponent(type) : "";
    const result = await apiRequest<{ data: { data: Entry[] } }>("/api/v1/admin/cms/entries" + query);
    setItems(result.data.data);
  }, [type]);

  useEffect(() => {
    let active = true;
    const query = type ? "?type=" + encodeURIComponent(type) : "";
    apiRequest<{ data: { data: Entry[] } }>("/api/v1/admin/cms/entries" + query)
      .then((result) => { if (active) setItems(result.data.data); })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : "Could not load CMS."); });
    return () => { active = false; };
  }, [type]);

  function set<K extends keyof typeof empty>(key: K, value: string) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function edit(entry: Entry) {
    setEditing(entry.id);
    setForm({
      content_type: entry.content_type, locale: entry.locale, slug: entry.slug, title: entry.title,
      excerpt: entry.excerpt ?? "", body: entry.body ?? "", status: entry.status,
      seo_title: entry.seo_title ?? "", seo_description: entry.seo_description ?? "",
      metadata: JSON.stringify(entry.metadata ?? {}, null, 2),
    });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      const metadata = JSON.parse(form.metadata || "{}") as Record<string, unknown>;
      if (!metadata || Array.isArray(metadata) || typeof metadata !== "object") throw new Error("Metadata must be a JSON object.");
      const payload = { ...form, metadata };
      delete (payload as Partial<typeof payload>).metadata;
      const requestBody = { ...payload, metadata };
      await apiRequest(editing ? "/api/v1/admin/cms/entries/" + editing : "/api/v1/admin/cms/entries", {
        method: editing ? "PATCH" : "POST", csrf: true, body: requestBody,
      });
      setNotice(bn ? "কনটেন্ট সংরক্ষণ হয়েছে।" : "Content saved.");
      setEditing(null); setForm({ ...empty, content_type: type || empty.content_type }); await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save content.");
    } finally { setBusy(false); }
  }

  async function remove(entry: Entry) {
    if (!window.confirm("Delete this content entry?")) return;
    setBusy(true); setError("");
    try {
      await apiRequest("/api/v1/admin/cms/entries/" + entry.id, { method: "DELETE", csrf: true });
      await load();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not delete entry."); }
    finally { setBusy(false); }
  }

  return <div className="admin-management-page">
    <div className="dashboard-top"><div><span className="section-index">WEBSITE / CONTENT MANAGEMENT</span><h2>{bn ? "CMS ও কনটেন্ট" : "CMS & content"}</h2><p>{bn ? "দ্বিভাষিক পেজ, ইনসাইট, Conciliation Panel, Specialist Capabilities এবং team profile পরিচালনা করুন।" : "Manage bilingual pages, insights, Conciliation Panel, Specialist Capabilities and people profiles."}</p></div></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="form-success" role="status">{notice}</p>}
    <section className="admin-management-card">
      <div className="admin-management-heading"><h3>{editing ? "Edit content" : "Create content"}</h3></div>
      <form className="admin-management-form" onSubmit={save}>
        <label>Content type<select value={form.content_type} onChange={(event) => set("content_type", event.target.value)}>{types.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label>Language<select value={form.locale} onChange={(event) => set("locale", event.target.value)}><option value="en">English</option><option value="bn">বাংলা</option></select></label>
        <label>Title<input required minLength={2} maxLength={220} value={form.title} onChange={(event) => set("title", event.target.value)} /></label>
        <label>Slug<input maxLength={160} value={form.slug} onChange={(event) => set("slug", event.target.value)} /></label>
        <label>Short description / excerpt<textarea maxLength={500} value={form.excerpt} onChange={(event) => set("excerpt", event.target.value)} /></label>
        <label>Published content<textarea rows={8} maxLength={50000} value={form.body} onChange={(event) => set("body", event.target.value)} /></label>
        <label>Metadata (JSON object)<textarea rows={4} value={form.metadata} onChange={(event) => set("metadata", event.target.value)} placeholder='{"category":"Commercial mediation","expertise":["Banking","Corporate"]}' /></label>
        <label>SEO title<input maxLength={220} value={form.seo_title} onChange={(event) => set("seo_title", event.target.value)} /></label>
        <label>SEO description<textarea maxLength={320} value={form.seo_description} onChange={(event) => set("seo_description", event.target.value)} /></label>
        <label>Status<select value={form.status} onChange={(event) => set("status", event.target.value)}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
        <div className="admin-management-actions"><button className="button" disabled={busy}>{busy ? "Saving…" : editing ? "Update" : "Create"}</button>{editing && <button type="button" className="button button-outline" onClick={() => { setEditing(null); setForm({ ...empty, content_type: type || empty.content_type }); }}>Cancel</button>}</div>
      </form>
      <p className="admin-management-note">Publishing a record makes it available on the matching public page for the selected language. Keep drafts unpublished until approved.</p>
    </section>
    <section id="cms-content-library" className="admin-management-card">
      <div className="admin-management-heading admin-management-heading-row"><h3>Content library</h3><select value={type} onChange={(event) => setType(event.target.value)}><option value="">All types</option>{types.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
      <div className="admin-management-table-wrap"><table className="admin-management-table"><thead><tr><th>Title</th><th>Type</th><th>Locale</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        {items.map((entry) => <tr key={entry.id}><td><strong>{entry.title}</strong><small>/{entry.slug}</small></td><td>{entry.content_type}</td><td>{entry.locale}</td><td>{entry.status}</td><td><button type="button" className="button button-outline button-small" onClick={() => edit(entry)}>Edit</button> <button type="button" className="button button-outline button-small danger" onClick={() => void remove(entry)}>Delete</button></td></tr>)}
        {items.length === 0 && <tr><td colSpan={5}>No entries found for this filter.</td></tr>}
      </tbody></table></div>
    </section>
  </div>;
}
