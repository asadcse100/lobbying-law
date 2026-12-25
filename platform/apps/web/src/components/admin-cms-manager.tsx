"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";
import RichTextEditor from "@/components/rich-text-editor";

type Entry = {
  id: number; content_type: string; locale: string; slug: string; title: string;
  excerpt: string | null; body: string | null; status: string; seo_title: string | null;
  seo_description: string | null; metadata: Record<string, unknown> | null;
};
const types = [
  ["page", "Page"], ["insight", "Insight / article"], ["faq", "FAQ"], ["announcement", "Announcement"],
  ["specialist_capability", "Specialist capability"], ["practice_area", "Practice area"], ["case_study", "Case study"], ["credential", "Institutional recognition / credential"], ["resource", "Resource / download"], ["publication", "Research / publication"], ["career", "Career opportunity"], ["governance", "Ethics & governance"], ["panel_member", "ADR Panel member"],
  ["board_member", "Board profile"], ["team_member", "Team profile"], ["mission_value", "Mission / Vision / Core Value"], ["organogram", "Company organogram"],
  ["privacy_policy", "Privacy Policy"], ["terms_of_use", "Terms of Use"], ["disclaimer", "Disclaimer"], ["cookie_notice", "Cookie Notice"],
] as const;
const empty = {
  content_type: "page", locale: "en", slug: "", title: "", excerpt: "", body: "",
  status: "draft", seo_title: "", seo_description: "", metadata: "{}",
};

export default function AdminCmsManager({ locale, initialType = "" }: { locale: Locale; initialType?: string }) {
  const bn = locale === "bn";
  const [items, setItems] = useState<Entry[]>([]);
  const [organogramEntries, setOrganogramEntries] = useState<Entry[]>([]);
  const [orgFields, setOrgFields] = useState({ position: "", department: "", parent_slug: "", display_order: "0", photo_url: "" });
  const [profileFields, setProfileFields] = useState({ position: "", photo_url: "", linkedin_url: "", display_order: "0", panel_number: "1" });
  const [insightFields, setInsightFields] = useState({ category: "", author: "Editorial Team", read_time: "5", cover_image: "", cover_image_alt: "" });
  const [capabilityFields, setCapabilityFields] = useState({ category: "", cover_image: "", cover_image_alt: "", display_order: "0" });
  const [resourceFields, setResourceFields] = useState({ resource_type: "photo", category: "", cover_image: "", cover_image_alt: "", video_url: "", download_url: "", display_order: "0" });
  const [resourceImageFile, setResourceImageFile] = useState<File | null>(null);
  const [uploadingResourceImage, setUploadingResourceImage] = useState(false);
  const [capabilityImageFile, setCapabilityImageFile] = useState<File | null>(null);
  const [uploadingCapabilityImage, setUploadingCapabilityImage] = useState(false);
  const [legalFields, setLegalFields] = useState({ effective_date: "", version: "1.0", review_status: "draft" });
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
    apiRequest<{ data: { data: Entry[] } }>("/api/v1/admin/cms/entries?type=organogram")
      .then((result) => { if (active) setOrganogramEntries(result.data.data); })
      .catch(() => { if (active) setOrganogramEntries([]); });
    return () => { active = false; };
  }, [items]);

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
    const metadata = entry.metadata ?? {};
    setProfileFields({ position: String(metadata.position ?? metadata.designation ?? metadata.role ?? ""), photo_url: String(metadata.photo_url ?? ""), linkedin_url: String(metadata.linkedin_url ?? ""), display_order: String(metadata.display_order ?? "0"), panel_number: String(metadata.panel_number ?? "1") });
    setInsightFields({ category: String(metadata.category ?? ""), author: String(metadata.author ?? "Editorial Team"), read_time: String(metadata.read_time ?? "5"), cover_image: String(metadata.cover_image ?? ""), cover_image_alt: String(metadata.cover_image_alt ?? "") });
    setCapabilityFields({ category: String(metadata.category ?? ""), cover_image: String(metadata.cover_image ?? ""), cover_image_alt: String(metadata.cover_image_alt ?? ""), display_order: String(metadata.display_order ?? "0") });
    setCapabilityImageFile(null);
    setResourceFields({ resource_type: String(metadata.resource_type ?? metadata.resource_kind ?? (metadata.video_url ? "video" : metadata.download_url ? "ebook" : "photo")), category: String(metadata.category ?? ""), cover_image: String(metadata.cover_image ?? metadata.photo_url ?? ""), cover_image_alt: String(metadata.cover_image_alt ?? ""), video_url: String(metadata.video_url ?? metadata.youtube_url ?? ""), download_url: String(metadata.download_url ?? metadata.file_url ?? ""), display_order: String(metadata.display_order ?? "0") });
    setResourceImageFile(null);
    setLegalFields({ effective_date: String(metadata.effective_date ?? ""), version: String(metadata.version ?? "1.0"), review_status: String(metadata.review_status ?? "draft") });
    setOrgFields({
      position: String(metadata.position ?? ""),
      department: String(metadata.department ?? ""),
      parent_slug: String(metadata.parent_slug ?? ""),
      display_order: String(metadata.display_order ?? "0"),
      photo_url: String(metadata.photo_url ?? ""),
    });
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
      if (form.content_type === "specialist_capability" && capabilityImageFile) throw new Error("Upload the selected cover image before saving this capability.");
      if (form.content_type === "resource" && resourceImageFile) throw new Error("Upload the selected resource image before saving this entry.");
      let metadata: Record<string, unknown>;
      if (form.content_type === "insight") {
        metadata = { category: insightFields.category.trim() || "Insights", author: insightFields.author.trim() || "Editorial Team", read_time: Number(insightFields.read_time) || 5, cover_image: insightFields.cover_image.trim() || null, cover_image_alt: insightFields.cover_image_alt.trim() || null };
      } else if (form.content_type === "specialist_capability") {
        metadata = { category: capabilityFields.category.trim() || "Specialist capability", cover_image: capabilityFields.cover_image.trim() || null, cover_image_alt: capabilityFields.cover_image_alt.trim() || null, display_order: Number(capabilityFields.display_order) || 0 };
      } else if (form.content_type === "resource") {
        const existingMetadata = JSON.parse(form.metadata || "{}") as Record<string, unknown>;
        metadata = { ...existingMetadata, resource_type: resourceFields.resource_type, category: resourceFields.category.trim() || null, cover_image: resourceFields.cover_image.trim() || null, cover_image_alt: resourceFields.cover_image_alt.trim() || null, video_url: resourceFields.video_url.trim() || null, download_url: resourceFields.download_url.trim() || null, display_order: Number(resourceFields.display_order) || 0 };
      } else if (["privacy_policy", "terms_of_use", "disclaimer", "cookie_notice"].includes(form.content_type)) {
        metadata = { effective_date: legalFields.effective_date || null, version: legalFields.version.trim() || "1.0", review_status: legalFields.review_status };
      } else if (form.content_type === "board_member" || form.content_type === "team_member" || form.content_type === "panel_member") {
        metadata = { position: profileFields.position.trim(), photo_url: profileFields.photo_url.trim() || null, linkedin_url: profileFields.linkedin_url.trim() || null, display_order: Number(profileFields.display_order) || 0 };
        if (form.content_type === "panel_member") metadata.panel_number = Number(profileFields.panel_number) || 1;
      } else if (form.content_type === "organogram") {
        metadata = {
          position: orgFields.position.trim(),
          department: orgFields.department.trim(),
          parent_slug: orgFields.parent_slug || null,
          display_order: Number(orgFields.display_order) || 0,
          photo_url: orgFields.photo_url.trim() || null,
        };
        if (form.slug.trim() === orgFields.parent_slug.trim() && orgFields.parent_slug.trim()) throw new Error("An organogram node cannot be its own parent.");
      } else {
        metadata = JSON.parse(form.metadata || "{}") as Record<string, unknown>;
      }
      if (!metadata || Array.isArray(metadata) || typeof metadata !== "object") throw new Error("Metadata must be a JSON object.");
      const payload = { ...form, metadata };
      delete (payload as Partial<typeof payload>).metadata;
      const requestBody = { ...payload, metadata };
      await apiRequest(editing ? "/api/v1/admin/cms/entries/" + editing : "/api/v1/admin/cms/entries", {
        method: editing ? "PATCH" : "POST", csrf: true, body: requestBody,
      });
      setNotice(bn ? "কনটেন্ট সংরক্ষণ হয়েছে।" : "Content saved.");
      setEditing(null); setForm({ ...empty, content_type: type || empty.content_type }); setOrgFields({ position: "", department: "", parent_slug: "", display_order: "0", photo_url: "" }); setProfileFields({ position: "", photo_url: "", linkedin_url: "", display_order: "0", panel_number: "1" }); setInsightFields({ category: "", author: "Editorial Team", read_time: "5", cover_image: "", cover_image_alt: "" }); setCapabilityFields({ category: "", cover_image: "", cover_image_alt: "", display_order: "0" }); setCapabilityImageFile(null); setResourceFields({ resource_type: "photo", category: "", cover_image: "", cover_image_alt: "", video_url: "", download_url: "", display_order: "0" }); setResourceImageFile(null); setLegalFields({ effective_date: "", version: "1.0", review_status: "draft" }); await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save content.");
    } finally { setBusy(false); }
  }

  async function uploadCapabilityImage() {
    if (!capabilityImageFile) return;
    setUploadingCapabilityImage(true);
    setError("");
    setNotice("");
    const body = new FormData();
    body.set("image", capabilityImageFile);
    try {
      const result = await apiRequest<{ data: { url: string } }>("/api/v1/admin/cms/images", {
        method: "POST",
        csrf: true,
        body,
      });
      setCapabilityFields((current) => ({
        ...current,
        cover_image: result.data.url,
        cover_image_alt: current.cover_image_alt || capabilityImageFile.name.replace(/\.[^.]+$/, ""),
      }));
      setCapabilityImageFile(null);
      setNotice(bn ? "ছবি আপলোড হয়েছে। কনটেন্ট সংরক্ষণ করলে ছবিটি প্রকাশিত হবে।" : "Image uploaded. Save the content entry to publish it.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not upload image.");
    } finally {
      setUploadingCapabilityImage(false);
    }
  }

  async function uploadResourceImage() {
    if (!resourceImageFile) return;
    setUploadingResourceImage(true);
    setError("");
    setNotice("");
    const body = new FormData();
    body.set("image", resourceImageFile);
    body.set("purpose", "resource");
    try {
      const result = await apiRequest<{ data: { url: string } }>("/api/v1/admin/cms/images", { method: "POST", csrf: true, body });
      setResourceFields((current) => ({ ...current, cover_image: result.data.url, cover_image_alt: current.cover_image_alt || resourceImageFile.name.replace(/\.[^.]+$/, "") }));
      setResourceImageFile(null);
      setNotice(bn ? "রিসোর্সের ছবি আপলোড হয়েছে। সংরক্ষণ করলে এটি কনটেন্টের সঙ্গে যুক্ত হবে।" : "Resource image uploaded. Save the entry to attach it.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not upload the resource image.");
    } finally {
      setUploadingResourceImage(false);
    }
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

  return <div className="admin-management-page admin-cms-page">
    <div className="dashboard-top"><div><span className="section-index">WEBSITE / CONTENT MANAGEMENT</span><h2>{bn ? "CMS ও কনটেন্ট" : "CMS & content"}</h2><p>{bn ? "দ্বিভাষিক পেজ, সেবার ক্ষেত্র, কেস স্টাডি, প্রাতিষ্ঠানিক স্বীকৃতি, রিসোর্স, প্রকাশনা, ক্যারিয়ার ও governance কনটেন্ট পরিচালনা করুন।" : "Manage bilingual pages, practice areas, case studies, institutional credentials, resources, publications, careers, governance, articles, mediator profiles and company information."}</p></div></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="form-success" role="status">{notice}</p>}
    <section className="admin-management-card">
      <div className="admin-management-heading"><h3>{editing ? "Edit content" : "Create content"}</h3><p>Structured content editor · changes remain Draft until published.</p></div>
      <form className="admin-management-form admin-form-grid" onSubmit={save}>
        <label>Content type<select value={form.content_type} onChange={(event) => set("content_type", event.target.value)}>{types.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label>Language<select value={form.locale} onChange={(event) => set("locale", event.target.value)}><option value="en">English</option><option value="bn">বাংলা</option></select></label>
        <label>Title<input required minLength={2} maxLength={220} value={form.title} onChange={(event) => set("title", event.target.value)} /></label>
        <label>Slug<input maxLength={160} value={form.slug} onChange={(event) => set("slug", event.target.value)} /></label>
        <label>Short description / excerpt<textarea maxLength={500} value={form.excerpt} onChange={(event) => set("excerpt", event.target.value)} /></label>
        <div className="admin-form-wide admin-cms-rich-text-field">
          <span className="admin-cms-rich-text-label">
            {["privacy_policy", "terms_of_use", "disclaimer", "cookie_notice"].includes(form.content_type) ? "Document content" : form.content_type === "insight" ? "Full article content" : "Published content"}
          </span>
          <RichTextEditor
            value={form.body}
            onChange={(value) => set("body", value)}
            placeholder={form.content_type === "insight" ? "Write the full article…" : "Write the approved content here…"}
            locale={form.locale as "en" | "bn"}
          />
        </div>
        {form.content_type === "insight" ? <>
          <label>Article category<input value={insightFields.category} onChange={(event) => setInsightFields((current) => ({ ...current, category: event.target.value }))} placeholder="e.g. Corporate Advisory & Regulatory Compliance" /></label>
          <label>Author / editorial desk<input value={insightFields.author} onChange={(event) => setInsightFields((current) => ({ ...current, author: event.target.value }))} placeholder="Editorial Team" /></label>
          <label>Reading time (minutes)<input type="number" min="1" max="120" value={insightFields.read_time} onChange={(event) => setInsightFields((current) => ({ ...current, read_time: event.target.value }))} /></label>
          <label>Cover image URL<input type="text" inputMode="url" value={insightFields.cover_image} onChange={(event) => setInsightFields((current) => ({ ...current, cover_image: event.target.value }))} placeholder="/images/insights/article.jpg or https://…" /></label>
          <label>Cover image alt text<input value={insightFields.cover_image_alt} onChange={(event) => setInsightFields((current) => ({ ...current, cover_image_alt: event.target.value }))} maxLength={180} placeholder="Describe the article cover image" /></label>
        </> : form.content_type === "specialist_capability" ? <>
          <label>Capability category<input value={capabilityFields.category} onChange={(event) => setCapabilityFields((current) => ({ ...current, category: event.target.value }))} placeholder="e.g. Business & Financial Research" /></label>
          <label>Cover image URL (optional)<input type="text" inputMode="url" value={capabilityFields.cover_image} onChange={(event) => setCapabilityFields((current) => ({ ...current, cover_image: event.target.value }))} placeholder="/storage/cms/ll-cure/image.webp or https://…" /></label>
          <label>Image alt text<input maxLength={180} value={capabilityFields.cover_image_alt} onChange={(event) => setCapabilityFields((current) => ({ ...current, cover_image_alt: event.target.value }))} placeholder="Describe the image for accessibility" /></label>
          <label>Display order<input type="number" min="0" max="9999" value={capabilityFields.display_order} onChange={(event) => setCapabilityFields((current) => ({ ...current, display_order: event.target.value }))} /></label>
          <div className="admin-cms-image-upload admin-form-wide">
            <label>Upload cover image (JPG, PNG or WebP; maximum 8 MB)
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setCapabilityImageFile(event.target.files?.[0] ?? null)} />
            </label>
            {capabilityImageFile && <small className="admin-cms-image-help">Selected: {capabilityImageFile.name}. Upload it before saving the content.</small>}
            {capabilityFields.cover_image && <div className="admin-cms-image-preview">
              <img src={capabilityFields.cover_image} alt={capabilityFields.cover_image_alt || "LL-CURE cover preview"} />
              <div><strong>Current cover image</strong><small>{capabilityFields.cover_image}</small></div>
              <button type="button" className="button button-outline button-small" onClick={() => setCapabilityFields((current) => ({ ...current, cover_image: "", cover_image_alt: "" }))}>Remove image</button>
            </div>}
            <button type="button" className="button button-outline button-small" disabled={!capabilityImageFile || uploadingCapabilityImage || busy} onClick={() => void uploadCapabilityImage()}>
              {uploadingCapabilityImage ? "Uploading…" : "Upload image"}
            </button>
          </div>
        </> : form.content_type === "resource" ? <>
          <label>Library type<select value={resourceFields.resource_type} onChange={(event) => setResourceFields((current) => ({ ...current, resource_type: event.target.value }))}><option value="photo">Photo / image</option><option value="video">Video</option><option value="ebook">E-book / guide / document</option></select></label>
          <label>Collection / category<input value={resourceFields.category} onChange={(event) => setResourceFields((current) => ({ ...current, category: event.target.value }))} placeholder="e.g. Conferences, Mediation guides, Webinars" /></label>
          <label>Cover / thumbnail image URL<input type="text" inputMode="url" value={resourceFields.cover_image} onChange={(event) => setResourceFields((current) => ({ ...current, cover_image: event.target.value }))} placeholder="/storage/cms/resources/cover.webp or https://…" /></label>
          <label>Image alt text<input maxLength={180} value={resourceFields.cover_image_alt} onChange={(event) => setResourceFields((current) => ({ ...current, cover_image_alt: event.target.value }))} placeholder="Describe the image for accessibility" /></label>
          {resourceFields.resource_type === "video" && <label className="admin-form-wide">Video URL (HTTPS)<input type="url" inputMode="url" value={resourceFields.video_url} onChange={(event) => setResourceFields((current) => ({ ...current, video_url: event.target.value }))} placeholder="https://youtu.be/… or https://…/video.mp4" /></label>}
          {resourceFields.resource_type === "ebook" && <label className="admin-form-wide">Download / file URL<input type="text" inputMode="url" value={resourceFields.download_url} onChange={(event) => setResourceFields((current) => ({ ...current, download_url: event.target.value }))} placeholder="/storage/resources/guide.pdf or https://…" /></label>}
          <label>Display order<input type="number" min="0" max="9999" value={resourceFields.display_order} onChange={(event) => setResourceFields((current) => ({ ...current, display_order: event.target.value }))} /></label>
          <div className="admin-cms-image-upload admin-form-wide">
            <label>Upload cover image (JPG, PNG or WebP; maximum 8 MB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setResourceImageFile(event.target.files?.[0] ?? null)} /></label>
            {resourceImageFile && <small className="admin-cms-image-help">Selected: {resourceImageFile.name}. Upload it before saving the entry.</small>}
            {resourceFields.cover_image && <div className="admin-cms-image-preview"><img src={resourceFields.cover_image} alt={resourceFields.cover_image_alt || "Resource cover preview"} /><div><strong>Current image</strong><small>{resourceFields.cover_image}</small></div><button type="button" className="button button-outline button-small" onClick={() => setResourceFields((current) => ({ ...current, cover_image: "", cover_image_alt: "" }))}>Remove image</button></div>}
            <button type="button" className="button button-outline button-small" disabled={!resourceImageFile || uploadingResourceImage || busy} onClick={() => void uploadResourceImage()}>{uploadingResourceImage ? "Uploading…" : "Upload image"}</button>
          </div>
        </> : ["privacy_policy", "terms_of_use", "disclaimer", "cookie_notice"].includes(form.content_type) ? <>
          <label>Effective date<input type="date" value={legalFields.effective_date} onChange={(event) => setLegalFields((current) => ({ ...current, effective_date: event.target.value }))} /></label>
          <label>Document version<input maxLength={40} value={legalFields.version} onChange={(event) => setLegalFields((current) => ({ ...current, version: event.target.value }))} placeholder="1.0" /></label>
          <label>Review status<select value={legalFields.review_status} onChange={(event) => setLegalFields((current) => ({ ...current, review_status: event.target.value }))}><option value="draft">Awaiting legal review</option><option value="approved">Approved for publication</option></select></label>
          <p className="legal-cms-review-note admin-form-wide">Publish only after the final wording, applicable jurisdiction, effective date and company approval have been verified. Draft documents are not exposed publicly.</p>
        </> : (form.content_type === "board_member" || form.content_type === "team_member" || form.content_type === "panel_member") ? <>
          <label>Designation / Position<input value={profileFields.position} onChange={(event) => setProfileFields((current) => ({ ...current, position: event.target.value }))} placeholder="e.g. Director" /></label>
          <label>Profile photo URL<input type="text" inputMode="url" value={profileFields.photo_url} onChange={(event) => setProfileFields((current) => ({ ...current, photo_url: event.target.value }))} placeholder="/images/team/name.jpg or https://…" /></label>
          <label>LinkedIn profile URL<input type="url" value={profileFields.linkedin_url} onChange={(event) => setProfileFields((current) => ({ ...current, linkedin_url: event.target.value }))} placeholder="https://www.linkedin.com/in/…" /></label>
          <label>Display order<input type="number" min="0" max="9999" value={profileFields.display_order} onChange={(event) => setProfileFields((current) => ({ ...current, display_order: event.target.value }))} /></label>
          {form.content_type === "panel_member" && <label>ADR Panel number<input type="number" min="1" max="99" step="1" required value={profileFields.panel_number} onChange={(event) => setProfileFields((current) => ({ ...current, panel_number: event.target.value }))} /><small>Members with the same number appear under the same heading, such as Panel -1 or Panel -2.</small></label>}
        </> : form.content_type === "organogram" ? <>
          <label>Designation<input value={orgFields.position} onChange={(event) => setOrgFields((current) => ({ ...current, position: event.target.value }))} placeholder="e.g. Managing Director" /></label>
          <label>Department<input value={orgFields.department} onChange={(event) => setOrgFields((current) => ({ ...current, department: event.target.value }))} placeholder="e.g. Executive Management" /></label>
          <label>Reports to<select value={orgFields.parent_slug} onChange={(event) => setOrgFields((current) => ({ ...current, parent_slug: event.target.value }))}><option value="">Top level / Board</option>{organogramEntries.filter((entry) => entry.locale === form.locale && entry.id !== editing).map((entry) => <option value={entry.slug} key={entry.id}>{entry.title} — {String(entry.metadata?.position ?? entry.title)}</option>)}</select></label>
          <label>Display order<input type="number" min="0" max="9999" value={orgFields.display_order} onChange={(event) => setOrgFields((current) => ({ ...current, display_order: event.target.value }))} /></label>
          <label>Photo URL (optional)<input type="text" inputMode="url" value={orgFields.photo_url} onChange={(event) => setOrgFields((current) => ({ ...current, photo_url: event.target.value }))} placeholder="https://… or /images/…" /></label>
        </> : <label className="admin-form-wide">Metadata (JSON object)<textarea rows={4} value={form.metadata} onChange={(event) => set("metadata", event.target.value)} placeholder='{"category":"Commercial mediation","expertise":["Banking","Corporate"]}' /></label>}
        <label>SEO title<input maxLength={220} value={form.seo_title} onChange={(event) => set("seo_title", event.target.value)} /></label>
        <label>SEO description<textarea maxLength={320} value={form.seo_description} onChange={(event) => set("seo_description", event.target.value)} /></label>
        <label>Status<select value={form.status} onChange={(event) => set("status", event.target.value)}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
        <div className="admin-management-actions admin-form-wide"><button className="button" disabled={busy}>{busy ? "Saving…" : editing ? "Update" : "Create"}</button>{editing && <button type="button" className="button button-outline" onClick={() => { setEditing(null); setForm({ ...empty, content_type: type || empty.content_type }); setOrgFields({ position: "", department: "", parent_slug: "", display_order: "0", photo_url: "" }); setProfileFields({ position: "", photo_url: "", linkedin_url: "", display_order: "0", panel_number: "1" }); setCapabilityFields({ category: "", cover_image: "", cover_image_alt: "", display_order: "0" }); setCapabilityImageFile(null); setResourceFields({ resource_type: "photo", category: "", cover_image: "", cover_image_alt: "", video_url: "", download_url: "", display_order: "0" }); setResourceImageFile(null); }}>Cancel</button>}</div>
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
