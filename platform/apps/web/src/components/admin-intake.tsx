"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Queue = "adr" | "mediation_applications" | "enquiries" | "fee_quotes";

type IntakeItem = {
  id: number;
  reference: string;
  status: string;
  created_at: string;
  applicant_type?: string;
  applicant_name?: string;
  name?: string;
  organisation: string | null;
  email: string;
  phone?: string | null;
  counterparty_name?: string | null;
  dispute_category?: string;
  claim_amount_band?: string | null;
  summary?: string;
  subject?: string | null;
  message?: string;
  dispute_type?: string;
  claim_amount_range?: string | null;
  details?: string | null;
  application_type?: "one_party" | "multi_party";
  original_filename?: string;
  size_bytes?: number;
};

type Page = {
  data: IntakeItem[];
  current_page: number;
  last_page: number;
  total: number;
};

const statusOptions: Record<Queue, string[]> = {
  adr: ["received", "screening", "awaiting_documents", "awaiting_mutual_consent", "declined", "withdrawn"],
  mediation_applications: ["received", "screening", "awaiting_documents", "awaiting_mutual_consent", "declined", "withdrawn"],
  enquiries: ["new", "in_progress", "responded", "closed", "spam"],
  fee_quotes: ["new", "reviewing", "issued", "accepted", "declined", "closed"],
};

const endpoints: Record<Queue, string> = {
  adr: "adr-requests",
  mediation_applications: "mediation-applications",
  enquiries: "enquiries",
  fee_quotes: "fee-quotes",
};

function formatFileSize(bytes?: number): string {
  if (!bytes) return "—";
  return bytes >= 1024 * 1024
    ? (bytes / (1024 * 1024)).toFixed(1) + " MB"
    : Math.max(1, Math.round(bytes / 1024)) + " KB";
}

export default function AdminIntake({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [queue, setQueue] = useState<Queue>("mediation_applications");
  const [page, setPage] = useState<Page | null>(null);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const params = new URLSearchParams({ page: String(pageNumber) });
    if (status) params.set("status", status);
    if (query) params.set("search", query);

    try {
      const result = await apiRequest<{ data: Page }>(
        "/api/v1/admin/intake/" + endpoints[queue] + "?" + params.toString(),
      );
      setPage(result.data);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load intake queue.");
    } finally {
      setLoading(false);
    }
  }, [pageNumber, query, queue, status]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(pageNumber) });
    if (status) params.set("status", status);
    if (query) params.set("search", query);

    async function fetchInitialQueue() {
      try {
        const result = await apiRequest<{ data: Page }>(
          "/api/v1/admin/intake/" + endpoints[queue] + "?" + params.toString(),
        );
        if (active) {
          setPage(result.data);
          setError("");
        }
      } catch (caught) {
        if (active) {
          setError(caught instanceof Error ? caught.message : "Unable to load intake queue.");
        }
      }
    }

    void fetchInitialQueue();
    return () => {
      active = false;
    };
  }, [pageNumber, query, queue, status]);

  function changeQueue(nextQueue: Queue) {
    setQueue(nextQueue);
    setStatus("");
    setSearch("");
    setQuery("");
    setPageNumber(1);
    setPage(null);
    setError("");
    setLoading(true);
  }

  function searchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPageNumber(1);
    setQuery(search.trim());
    setLoading(true);
  }

  async function updateStatus(id: number, nextStatus: string) {
    setBusyId(id);
    setLoading(true);
    setError("");
    try {
      await apiRequest("/api/v1/admin/intake/" + endpoints[queue] + "/" + id + "/status", {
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
      new: "নতুন",
      in_progress: "কাজ চলছে",
      responded: "জবাব দেওয়া হয়েছে",
      closed: "বন্ধ",
      spam: "স্প্যাম",
      reviewing: "পর্যালোচনা চলছে",
      issued: "কোটেশন দেওয়া হয়েছে",
      accepted: "গৃহীত",
    };
    return map[value] ?? value;
  };

  const queueTitle = queue === "adr"
    ? (bn ? "ADR অনুরোধ" : "ADR requests")
    : queue === "mediation_applications"
      ? (bn ? "মধ্যস্থতার আবেদন" : "Mediation applications")
      : queue === "enquiries"
        ? (bn ? "সাধারণ যোগাযোগ" : "General enquiries")
        : (bn ? "ফি কোটেশন" : "Fee quotations");

  const queueDescription = queue === "mediation_applications"
    ? (bn ? "আবেদনকারীদের পূরণ করা PDF পর্যালোচনা ও পরিচালনা করুন।" : "Review completed application PDFs submitted by applicants.")
    : (bn ? "প্রাথমিক অনুরোধ, সাধারণ enquiry ও fee quote পরিচালনা করুন।" : "Review and manage ADR requests, general enquiries and fee quotations.");

  const isMediationApplications = queue === "mediation_applications";

  return <div className="admin-intake">
    <div className="dashboard-top">
      <div><span className="section-index">LLCA / INTAKE MANAGEMENT</span><h2>{queueTitle}</h2><p>{queueDescription}</p></div>
      <div className="intake-heading-actions"><span className="intake-total">{page?.total ?? "—"} {bn ? "টি রেকর্ড" : "records"}</span><button className="button button-outline" type="button" onClick={() => { setLoading(true); void load(); }} disabled={loading}>{loading ? (bn ? "লোড হচ্ছে…" : "Loading…") : (bn ? "রিফ্রেশ" : "Refresh")} ↻</button></div>
    </div>

    <div className="admin-queue-tabs" role="tablist" aria-label={bn ? "ইনটেক তালিকা" : "Intake queues"}>
      {(["mediation_applications", "adr", "enquiries", "fee_quotes"] as Queue[]).map((item) => <button key={item} type="button" role="tab" aria-selected={queue === item} className={queue === item ? "active" : ""} onClick={() => changeQueue(item)}>
        {item === "mediation_applications"
          ? (bn ? "মধ্যস্থতার আবেদন" : "Mediation applications")
          : item === "adr"
            ? (bn ? "ADR অনুরোধ" : "ADR requests")
            : item === "enquiries"
              ? "Enquiries"
              : (bn ? "ফি কোটেশন" : "Fee quotes")}
      </button>)}
    </div>

    <form className="intake-filters" onSubmit={searchSubmit}>
      <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={bn ? "Reference / ফাইল / নাম / প্রতিষ্ঠান খুঁজুন" : "Search reference, file, name or organisation"} />
      <select value={status} onChange={(event) => { setStatus(event.target.value); setPageNumber(1); setLoading(true); }}>
        <option value="">{bn ? "সব অবস্থা" : "All statuses"}</option>
        {statusOptions[queue].map((item) => <option key={item} value={item}>{statusLabel(item)}</option>)}
      </select>
      <button className="button" type="submit">{bn ? "খুঁজুন" : "Search"}</button>
    </form>

    {error && <p className="form-error" role="alert">{error}</p>}

    <div className="intake-table-wrap">
      <table className="intake-table">
        <thead><tr>
          <th>Reference</th>
          <th>{isMediationApplications ? (bn ? "আবেদনের ধরন" : "Application type") : (bn ? "আবেদনকারী / যোগাযোগ" : "Applicant / contact")}</th>
          <th>{isMediationApplications ? (bn ? "আবেদন PDF" : "Application PDF") : queue === "adr" ? (bn ? "বিরোধ" : "Dispute") : queue === "enquiries" ? (bn ? "বিষয়" : "Subject") : (bn ? "বিরোধের ধরন" : "Dispute type")}</th>
          <th>{isMediationApplications ? (bn ? "ফাইলের আকার" : "File size") : queue === "adr" ? (bn ? "দাবির পরিসর" : "Claim band") : queue === "enquiries" ? (bn ? "বার্তা" : "Message") : (bn ? "দাবির পরিসর" : "Claim band")}</th>
          <th>{bn ? "প্রাপ্তির তারিখ" : "Received"}</th>
          <th>{bn ? "অবস্থা / পদক্ষেপ" : "Status / action"}</th>
        </tr></thead>
        <tbody>
          {page?.data.map((item) => {
            const applicationType = item.application_type === "multi_party"
              ? (bn ? "একাধিক পক্ষ" : "Multi party")
              : (bn ? "এক পক্ষ" : "One party");
            const person = isMediationApplications ? applicationType : (item.applicant_name ?? item.name ?? "—");
            const subject = queue === "adr"
              ? item.dispute_category?.replaceAll("_", " ")
              : queue === "enquiries"
                ? (item.subject || "General enquiry")
                : item.dispute_type?.replaceAll("_", " ");
            const detail = queue === "adr"
              ? item.summary
              : queue === "enquiries"
                ? item.message
                : item.details;
            const claim = queue === "adr" ? item.claim_amount_band : item.claim_amount_range;

            return <tr key={item.id}>
              <td><strong>{item.reference}</strong><small>{isMediationApplications ? (bn ? "PDF আবেদন" : "PDF application") : item.organisation ?? person}</small></td>
              <td>
                {person}
                <small>{isMediationApplications
                  ? (bn ? "আবেদনকারীর তথ্য PDF-এর ভেতরে" : "Applicant details are inside the PDF")
                  : (queue === "adr" ? item.applicant_type + " · " : "") + (item.email ?? "")}</small>
              </td>
              <td>
                {isMediationApplications
                  ? <a href={"/api/v1/admin/intake/mediation-applications/" + item.id + "/download"}>{bn ? "PDF ডাউনলোড করুন" : "Download PDF"}</a>
                  : (subject ?? "—")}
                <small>{isMediationApplications ? item.original_filename : queue === "adr" ? (item.counterparty_name ?? "—") : item.organisation ?? "—"}</small>
              </td>
              <td>
                {isMediationApplications
                  ? formatFileSize(item.size_bytes)
                  : queue === "enquiries"
                    ? (detail ? detail.slice(0, 130) + (detail.length > 130 ? "…" : "") : "—")
                    : (claim ?? "—")}
              </td>
              <td>{new Date(item.created_at).toLocaleDateString(locale === "bn" ? "bn-BD" : "en-GB")}</td>
              <td><span className="status-pill">{statusLabel(item.status)}</span><select aria-label={"Update status for " + item.reference} value={item.status} disabled={busyId === item.id} onChange={(event) => void updateStatus(item.id, event.target.value)}>{statusOptions[queue].map((value) => <option value={value} key={value}>{statusLabel(value)}</option>)}</select></td>
            </tr>;
          })}
          {page && page.data.length === 0 && <tr><td colSpan={6}>{bn ? "কোনো রেকর্ড পাওয়া যায়নি।" : "No records found."}</td></tr>}
          {!page && !error && <tr><td colSpan={6}>{bn ? "রেকর্ড লোড হচ্ছে…" : "Loading records…"}</td></tr>}
        </tbody>
      </table>
    </div>

    <div className="intake-pagination"><span>{bn ? "পৃষ্ঠা" : "Page"} {page?.current_page ?? 1} / {page?.last_page ?? 1}</span><div>
      <button className="button button-outline" type="button" disabled={!page || page.current_page <= 1 || loading} onClick={() => { setLoading(true); setPageNumber((value) => Math.max(1, value - 1)); }}>{bn ? "আগের" : "Previous"}</button>
      <button className="button button-outline" type="button" disabled={!page || page.current_page >= page.last_page || loading} onClick={() => { setLoading(true); setPageNumber((value) => value + 1); }}>{bn ? "পরের" : "Next"}</button>
    </div></div>
    <p className="intake-disclaimer">{bn ? "আবেদনের status update কেবল প্রাথমিক intake পরিচালনার জন্য। এটি mutual consent যাচাই, formal case registration বা mediation শুরু হওয়ার প্রমাণ নয়।" : "Application status updates manage initial intake only. They do not verify mutual consent, register a formal case or commence mediation."}</p>
  </div>;
}
