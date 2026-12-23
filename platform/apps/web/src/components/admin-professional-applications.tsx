"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Application = {
  id: number; reference: string; application_type: string; name: string; organisation: string | null;
  email: string; phone: string | null; professional_title: string | null; years_experience: number | null;
  expertise: string | null; message: string; status: string; created_at: string;
};
type PageData = { data: Application[]; current_page: number; last_page: number; total: number };
const statuses = ["received", "screening", "shortlisted", "approved", "declined", "withdrawn"];
const types = ["partner", "mediator", "advisor", "ma_capital_advisor"];

export default function AdminProfessionalApplications({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [items, setItems] = useState<PageData | null>(null);
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page) });
    if (type) params.set("type", type);
    if (status) params.set("status", status);
    if (query) params.set("search", query);
    const result = await apiRequest<{ data: PageData }>("/api/v1/admin/professional-applications?" + params.toString());
    setItems(result.data);
  }, [page, query, status, type]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page) });
    if (type) params.set("type", type);
    if (status) params.set("status", status);
    if (query) params.set("search", query);
    apiRequest<{ data: PageData }>("/api/v1/admin/professional-applications?" + params.toString())
      .then((r) => { if (active) setItems(r.data); })
      .catch((e) => { if (active) setError(e instanceof Error ? e.message : "Could not load applications."); });
    return () => { active = false; };
  }, [page, query, status, type]);

  async function updateStatus(id: number, nextStatus: string) {
    setBusy(id); setError("");
    try {
      await apiRequest("/api/v1/admin/professional-applications/" + id + "/status", {
        method: "PATCH", csrf: true, body: { status: nextStatus },
      });
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not update application."); }
    finally { setBusy(null); }
  }

  return <div className="admin-management-page">
    <div className="dashboard-top"><div><span className="section-index">INTAKE / PROFESSIONAL APPLICATIONS</span><h2>{bn ? "পার্টনার, Mediator ও Advisor আবেদন" : "Professional applications"}</h2><p>{bn ? "পার্টনার, মধ্যস্থতাকারী, উপদেষ্টা এবং M&A আবেদন পর্যালোচনা ও status পরিচালনা করুন।" : "Review partner, mediator, adviser and M&A applications and manage their review status."}</p></div><strong className="intake-total">{items?.total ?? "—"} {bn ? "টি আবেদন" : "applications"}</strong></div>
    <section className="admin-management-card professional-onboarding-guidance">
      <div className="admin-management-heading">
        <span className="section-index">APPROVAL / ACCOUNT PROVISIONING</span>
        <h3>{bn ? "আবেদন অনুমোদন এবং Portal Account আলাদা ধাপ" : "Application approval and portal access are separate steps"}</h3>
        <p>{bn
          ? "Approved status শুধু আবেদনটির সিদ্ধান্ত রেকর্ড করে—এতে স্বয়ংক্রিয়ভাবে Login Account বা Case Access তৈরি হয় না। Client-কে Case নিবন্ধনের পর Case Invitation দিতে হবে; Mediator-কে যাচাইকৃত আবেদন ও আনুষ্ঠানিক Case Appointment-এর পর আমন্ত্রণ দিতে হবে; Partner-এর ক্ষেত্রে আগে প্রতিষ্ঠান যাচাই ও তৈরি করে Users & Roles-এ Partner Account যুক্ত করতে হবে, তারপর নির্দিষ্ট Case-এ access দিতে হবে।"
          : "An Approved status records the application decision; it does not automatically create a login account or grant case access. Invite clients after case registration; invite mediators after application review and a formal case appointment; for partners, verify and create the organisation, add its partner account in Users & Roles, then grant access only to the relevant case."}</p>
      </div>
      <div className="application-guidance-actions">
        <Link className="button button-outline button-small" href={"/" + locale + "/admin/cases"}>{bn ? "Case Management" : "Case Management"} ↗</Link>
        <Link className="button button-outline button-small" href={"/" + locale + "/admin/partners"}>{bn ? "Partner Management" : "Partner Management"} ↗</Link>
        <Link className="button button-outline button-small" href={"/" + locale + "/admin/users"}>{bn ? "Users & Roles" : "Users & Roles"} ↗</Link>
      </div>
    </section>
    {error && <p className="form-error" role="alert">{error}</p>}
    <section className="admin-management-card">
      <div className="admin-management-heading admin-management-heading-row"><h3>Application queue</h3><div className="application-filters">
        <select value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}><option value="">All types</option>{types.map((t) => <option key={t} value={t}>{t.replaceAll("_", " ")}</option>)}</select>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option>{statuses.map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}</select>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Reference / name / email" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); setQuery(search.trim()); setPage(1); } }} />
        <button type="button" className="button button-outline button-small" onClick={() => { setQuery(search.trim()); setPage(1); }}>Search</button>
      </div></div>
      <div className="admin-management-table-wrap"><table className="admin-management-table"><thead><tr><th>Reference / applicant</th><th>Application type</th><th>Contact</th><th>Statement</th><th>Received</th><th>Status</th></tr></thead><tbody>
        {items?.data.map((item) => <tr key={item.id}>
          <td><strong>{item.reference}</strong><small>{item.name}{item.organisation ? " · " + item.organisation : ""}</small></td>
          <td>{item.application_type.replaceAll("_", " ")}<small>{item.professional_title ?? "—"}{item.years_experience !== null ? " · " + item.years_experience + " yrs" : ""}</small></td>
          <td>{item.email}<small>{item.phone ?? "—"}</small></td>
          <td className="application-statement-cell" title={item.message}>{item.message.slice(0, 120)}{item.message.length > 120 ? "…" : ""}<small>{item.expertise ?? ""}</small></td>
          <td>{new Date(item.created_at).toLocaleDateString(locale === "bn" ? "bn-BD" : "en-GB")}</td>
          <td><select aria-label={"Status for " + item.reference} value={item.status} disabled={busy === item.id} onChange={(e) => void updateStatus(item.id, e.target.value)}>{statuses.map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}</select></td>
        </tr>)}
        {items?.data.length === 0 && <tr><td colSpan={6}>No applications found.</td></tr>}
        {!items && <tr><td colSpan={6}>Loading applications…</td></tr>}
      </tbody></table></div>
      <div className="intake-pagination"><span>Page {items?.current_page ?? 1} / {items?.last_page ?? 1}</span><div><button type="button" className="button button-outline button-small" disabled={!items || items.current_page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button><button type="button" className="button button-outline button-small" disabled={!items || items.current_page >= items.last_page} onClick={() => setPage((p) => p + 1)}>Next</button></div></div>
    </section>
  </div>;
}
