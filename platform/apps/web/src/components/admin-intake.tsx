"use client";

import { FormEvent, useCallback, useState } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type IntakeItem = {
  id: number;
  reference: string;
  applicant_type: string;
  organisation: string | null;
  applicant_name: string;
  email: string;
  phone: string | null;
  counterparty_name: string | null;
  dispute_category: string;
  claim_amount_band: string | null;
  summary: string;
  status: string;
  created_at: string;
};

type Page = {
  data: IntakeItem[];
  current_page: number;
  last_page: number;
  total: number;
};

const allowedStatuses = [
  "received",
  "screening",
  "awaiting_documents",
  "awaiting_mutual_consent",
  "declined",
  "withdrawn",
] as const;

export default function AdminIntake({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [page, setPage] = useState<Page | null>(null);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const params = new URLSearchParams({ page: String(pageNumber) });
    if (status) params.set("status", status);
    if (query) params.set("search", query);
    try {
      const result = await apiRequest<{ data: Page }>("/api/v1/admin/intake/adr-requests?" + params.toString());
      setPage(result.data);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load intake queue.");
    }
  }, [pageNumber, query, status]);

  async function searchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextQuery = search.trim();
    const params = new URLSearchParams({ page: "1" });
    if (status) params.set("status", status);
    if (nextQuery) params.set("search", nextQuery);
    setPageNumber(1);
    setQuery(nextQuery);
    setError("");
    try {
      const result = await apiRequest<{ data: Page }>("/api/v1/admin/intake/adr-requests?" + params.toString());
      setPage(result.data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load intake queue.");
    }
  }

  async function updateStatus(id: number, nextStatus: string) {
    setBusyId(id); setError("");
    try {
      await apiRequest("/api/v1/admin/intake/adr-requests/" + id + "/status", {
        method: "PATCH",
        body: { status: nextStatus },
        csrf: true,
      });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update status.");
    } finally {
      setBusyId(null);
    }
  }

  const statusLabel = (value: string) => {
    if (!bn) return value.replaceAll("_", " ");
    const map: Record<string, string> = {
      received: "গ্রহণ করা হয়েছে",
      screening: "প্রাথমিক যাচাই",
      awaiting_documents: "নথির অপেক্ষায়",
      awaiting_mutual_consent: "পারস্পরিক সম্মতির অপেক্ষায়",
      declined: "গ্রহণ করা হয়নি",
      withdrawn: "প্রত্যাহার",
    };
    return map[value] ?? value;
  };

  return <div className="admin-intake">
    <div className="dashboard-top">
      <div><span className="section-index">LLCA / INTAKE MANAGEMENT</span><h2>{bn ? "ADR intake queue" : "ADR intake queue"}</h2><p>{bn ? "প্রাথমিক অনুরোধের যাচাই ও পরবর্তী পদক্ষেপ পরিচালনা করুন।" : "Review initial requests and manage their screening status."}</p></div>
      <div className="intake-heading-actions"><span className="intake-total">{page?.total ?? "—"} {bn ? "টি রেকর্ড" : "records"}</span><button className="button button-outline" type="button" onClick={() => void load()}>{bn ? "রিফ্রেশ" : "Refresh"} ↻</button></div>
    </div>
    <form className="intake-filters" onSubmit={searchSubmit}>
      <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={bn ? "Reference / applicant / organisation খুঁজুন" : "Search reference, applicant or organisation"} />
      <select value={status} onChange={(event) => { setStatus(event.target.value); setPageNumber(1); }}>
        <option value="">{bn ? "সব অবস্থা" : "All statuses"}</option>
        {allowedStatuses.map((item) => <option key={item} value={item}>{statusLabel(item)}</option>)}
      </select>
      <button className="button" type="submit">{bn ? "খুঁজুন" : "Search"}</button>
    </form>
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="intake-table-wrap">
      <table className="intake-table">
        <thead><tr><th>Reference</th><th>{bn ? "আবেদনকারী" : "Applicant"}</th><th>{bn ? "বিরোধ" : "Dispute"}</th><th>{bn ? "দাবির পরিসর" : "Claim band"}</th><th>{bn ? "প্রাপ্তির তারিখ" : "Received"}</th><th>{bn ? "অবস্থা" : "Status / action"}</th></tr></thead>
        <tbody>
          {page?.data.map((item) => <tr key={item.id}>
            <td><strong>{item.reference}</strong><small>{item.organisation ?? item.applicant_name}</small></td>
            <td>{item.applicant_name}<small>{item.applicant_type} · {item.email}</small></td>
            <td>{item.dispute_category.replaceAll("_", " ")}<small>{item.counterparty_name ?? "—"}</small></td>
            <td>{item.claim_amount_band ?? "—"}</td>
            <td>{new Date(item.created_at).toLocaleDateString(locale === "bn" ? "bn-BD" : "en-GB")}</td>
            <td><span className="status-pill">{statusLabel(item.status)}</span><select aria-label={"Update status for " + item.reference} value={item.status} disabled={busyId === item.id} onChange={(event) => updateStatus(item.id, event.target.value)}>{allowedStatuses.map((value) => <option value={value} key={value}>{statusLabel(value)}</option>)}</select></td>
          </tr>)}
          {page && page.data.length === 0 && <tr><td colSpan={6}>{bn ? "কোনো রেকর্ড পাওয়া যায়নি।" : "No intake records found."}</td></tr>}
          {!page && !error && <tr><td colSpan={6}>{bn ? "রেকর্ড দেখতে রিফ্রেশ চাপুন।" : "Select Refresh to load the intake queue."}</td></tr>}
        </tbody>
      </table>
    </div>
    <div className="intake-pagination"><span>{bn ? "পৃষ্ঠা" : "Page"} {page?.current_page ?? 1} / {page?.last_page ?? 1}</span><div><button className="button button-outline" disabled={!page || page.current_page <= 1} onClick={() => setPageNumber((value) => Math.max(1, value - 1))}>{bn ? "আগের" : "Previous"}</button><button className="button button-outline" disabled={!page || page.current_page >= page.last_page} onClick={() => setPageNumber((value) => value + 1)}>{bn ? "পরের" : "Next"}</button></div></div>
    <p className="intake-disclaimer">{bn ? "Status update কেবল intake screening-এর জন্য। এটি mutual consent যাচাই, formal case registration বা mediation শুরু হওয়ার প্রমাণ নয়।" : "Status updates are for intake screening only. They do not verify mutual consent, register a formal case or commence mediation."}</p>
  </div>;
}
