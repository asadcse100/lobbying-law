"use client";

import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type FileKind =
  | "case_document"
  | "client_document"
  | "mediation_application_document"
  | "mediation_application_submission"
  | "cms_media";

type FileItem = {
  kind: FileKind;
  id: number;
  filename: string;
  category: string | null;
  mime_type: string | null;
  size_bytes: number | null;
  scan_status: string | null;
  record_status: string | null;
  created_at: string;
  source_reference: string | null;
  uploaded_by: string | null;
  visibility: string | null;
  context_title: string | null;
};

type PageData = {
  data: FileItem[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

type FileResponse = { data: PageData; meta: { available_kinds: FileKind[] } };

const kindLabels: Record<FileKind, [string, string]> = {
  case_document: ["Case documents", "কেস ডকুমেন্ট"],
  client_document: ["Client vault", "ক্লায়েন্ট ভল্ট"],
  mediation_application_document: ["Public application forms", "আবেদন ফরম"],
  mediation_application_submission: ["Submitted applications", "জমা দেওয়া আবেদন"],
  cms_media: ["CMS media", "CMS মিডিয়া"],
};

function fileSize(bytes: number | null): string {
  if (bytes === null || !Number.isFinite(bytes)) return "—";
  if (bytes < 1024) return String(bytes) + " B";
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = units[0];
  for (let index = 1; value >= 1024 && index < units.length; index += 1) {
    value /= 1024;
    unit = units[index];
  }
  return value.toFixed(1) + " " + unit;
}

function dateLabel(value: string, locale: Locale): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", {
        timeZone: "Asia/Dhaka",
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}

export default function AdminFileManager({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [items, setItems] = useState<PageData | null>(null);
  const [availableKinds, setAvailableKinds] = useState<FileKind[]>([]);
  const [kind, setKind] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), per_page: "25" });
      if (kind) params.set("kind", kind);
      if (query) params.set("search", query);
      const response = await apiRequest<FileResponse>("/api/v1/admin/files?" + params.toString());
      setItems(response.data);
      setAvailableKinds(response.meta?.available_kinds ?? []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load files.");
    } finally {
      setLoading(false);
    }
  }, [kind, page, query]);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  const title = bn ? "কেন্দ্রীয় ফাইল ম্যানেজার" : "Central file manager";
  const description = bn
    ? "অনুমোদিত ফাইলগুলো এক জায়গায় দেখুন। প্রতিটি ডাউনলোডে বিদ্যমান module permission, MFA এবং access policy কার্যকর থাকে।"
    : "Browse permitted files in one place. Existing module permissions, MFA and access policies remain enforced for every download.";

  return <div className="admin-management-page">
    <div className="dashboard-top">
      <div>
        <span className="section-index">LLCA / FILES &amp; STORAGE</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <strong className="intake-total">{(items?.total ?? 0).toLocaleString(bn ? "bn-BD" : "en-GB")} {bn ? "টি ফাইল" : "files"}</strong>
    </div>

    <section className="admin-management-card">
      <div className="admin-management-heading admin-management-heading-row">
        <div>
          <h3>{bn ? "ফাইল লাইব্রেরি" : "File library"}</h3>
          <p>{bn ? "আপনার role অনুযায়ী অনুমোদিত উৎসগুলো দেখানো হচ্ছে।" : "Only sources permitted by your staff role are shown."}</p>
        </div>
        <div className="application-filters">
          <select value={kind} onChange={(event) => { setKind(event.target.value); setPage(1); }}>
            <option value="">{bn ? "সব অনুমোদিত ফাইল" : "All permitted files"}</option>
            {availableKinds.map((value) => <option key={value} value={value}>{bn ? kindLabels[value][1] : kindLabels[value][0]}</option>)}
          </select>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={bn ? "ফাইল, রেফারেন্স বা ক্যাটাগরি খুঁজুন" : "Search filename, reference or category"}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                setQuery(search.trim());
                setPage(1);
              }
            }}
          />
          <button type="button" className="button button-outline button-small" onClick={() => { setQuery(search.trim()); setPage(1); }}>
            {bn ? "খুঁজুন" : "Search"}
          </button>
          <button type="button" className="button button-outline button-small" onClick={() => void load()} disabled={loading}>
            {bn ? "রিফ্রেশ" : "Refresh"}
          </button>
        </div>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="admin-management-table-wrap">
        <table className="admin-management-table">
          <thead>
            <tr>
              <th>{bn ? "ফাইল" : "File"}</th>
              <th>{bn ? "উৎস / রেফারেন্স" : "Source / reference"}</th>
              <th>{bn ? "ক্যাটাগরি" : "Category"}</th>
              <th>{bn ? "স্ট্যাটাস" : "Status"}</th>
              <th>{bn ? "সাইজ" : "Size"}</th>
              <th>{bn ? "আপলোড" : "Uploaded"}</th>
              <th>{bn ? "অ্যাকশন" : "Action"}</th>
            </tr>
          </thead>
          <tbody>
            {items?.data.map((item) => (
              <tr key={item.kind + "-" + item.id}>
                <td>
                  <strong>{item.filename}</strong>
                  <small>{item.context_title || (bn ? kindLabels[item.kind][1] : kindLabels[item.kind][0])}</small>
                </td>
                <td>
                  {item.source_reference || "—"}
                  <small>{item.uploaded_by || (bn ? "সিস্টেম / পাবলিক" : "System / public")}</small>
                </td>
                <td>{(item.category || "—").replaceAll("_", " ")}</td>
                <td>
                  <span className={item.scan_status === "clean" || item.scan_status === "not_scanned" ? "admin-state-good" : "admin-state-muted"}>
                    {(item.record_status || "available").replaceAll("_", " ")}
                  </span>
                  <small>{item.scan_status ? "Scan: " + item.scan_status.replaceAll("_", " ") : ""}</small>
                </td>
                <td>{fileSize(item.size_bytes)}</td>
                <td>{dateLabel(item.created_at, locale)}</td>
                <td>
                  <a
                    className="button button-outline button-small"
                    href={"/api/v1/admin/files/" + item.kind + "/" + item.id + "/download"}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {bn ? "ডাউনলোড" : "Download"}
                  </a>
                </td>
              </tr>
            ))}
            {loading && <tr><td colSpan={7}>{bn ? "লোড হচ্ছে…" : "Loading files…"}</td></tr>}
            {!loading && items?.data.length === 0 && <tr><td colSpan={7}>{bn ? "কোনো ফাইল পাওয়া যায়নি।" : "No files found."}</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="intake-pagination">
        <span>
          {bn ? "পৃষ্ঠা" : "Page"} {items?.current_page ?? 1} / {items?.last_page ?? 1}
          {" · "}{(items?.total ?? 0).toLocaleString(bn ? "bn-BD" : "en-GB")} {bn ? "টি রেকর্ড" : "records"}
        </span>
        <div>
          <button type="button" className="button button-outline button-small" disabled={!items || items.current_page <= 1 || loading} onClick={() => setPage((value) => value - 1)}>
            {bn ? "আগের" : "Previous"}
          </button>
          <button type="button" className="button button-outline button-small" disabled={!items || items.current_page >= items.last_page || loading} onClick={() => setPage((value) => value + 1)}>
            {bn ? "পরের" : "Next"}
          </button>
        </div>
      </div>
      <p className="admin-management-note">
        {bn
          ? "নিরাপত্তার জন্য কেন্দ্রীয় তালিকা থেকে ফাইল মুছে ফেলা বা archive করা যায় না। সংবেদনশীল ফাইল নিজ নিজ Case, Client বা Intake workflow-তেই পরিচালিত হবে; public CMS image তার বিদ্যমান public storage-এই থাকবে।"
          : "For retention and evidence integrity, files cannot be deleted or archived from this central list. Sensitive documents remain managed by their Case, Client or Intake workflows; public CMS images remain on their existing public storage disk."}
      </p>
    </section>
  </div>;
}
