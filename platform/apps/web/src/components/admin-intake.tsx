"use client";

import { Fragment, FormEvent, useCallback, useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Queue = "online_mediation" | "adr" | "mediation_applications" | "enquiries" | "fee_quotes";

type IntakeItem = {
  id: number;
  reference: string;
  status: string;
  created_at: string;
  applicant_type?: string;
  applicant_name?: string;
  name?: string;
  organisation: string | null;
  email?: string | null;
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
  party_count?: number;
  language?: string;
};

type OnlineApplicationDetail = {
  application_data?: { answers?: Record<string, unknown> };
};

type Page = {
  data: IntakeItem[];
  current_page: number;
  last_page: number;
  total: number;
};

const statusOptions: Record<Queue, string[]> = {
  online_mediation: ["received", "screening", "awaiting_documents", "awaiting_mutual_consent", "case_created", "declined", "withdrawn"],
  adr: ["received", "screening", "awaiting_documents", "awaiting_mutual_consent", "case_created", "declined", "withdrawn"],
  mediation_applications: ["received", "screening", "awaiting_documents", "awaiting_mutual_consent", "declined", "withdrawn"],
  enquiries: ["new", "in_progress", "responded", "closed", "spam"],
  fee_quotes: ["new", "reviewing", "issued", "accepted", "declined", "closed"],
};

const endpoints: Record<Queue, string> = {
  online_mediation: "online-mediation-applications",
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
  const [queue, setQueue] = useState<Queue>("online_mediation");
  const [page, setPage] = useState<Page | null>(null);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [onlineDetails, setOnlineDetails] = useState<Record<number, OnlineApplicationDetail>>({});
  const [detailBusyId, setDetailBusyId] = useState<number | null>(null);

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
    setExpandedId(null);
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

  async function toggleOnlineDetails(id: number) {
    if (expandedId === id) { setExpandedId(null); return; }
    setExpandedId(id);
    if (onlineDetails[id]) return;
    setDetailBusyId(id);
    try {
      const result = await apiRequest<{ data: OnlineApplicationDetail }>("/api/v1/admin/intake/online-mediation-applications/" + id);
      setOnlineDetails((current) => ({ ...current, [id]: result.data }));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load the full application.");
      setExpandedId(null);
    } finally { setDetailBusyId(null); }
  }

  function onlineAnswerLabel(key: string, bangla: boolean): string {
    const party = /^p([0-5])_(type|name|person|country|parent|phone|email|address|firm|counsel)$/.exec(key);
    if (party) {
      const labels: Record<string, string> = {
        type: bangla ? "পক্ষের ধরন" : "Party type", name: bangla ? "নাম" : "Name",
        person: bangla ? "যোগাযোগের ব্যক্তি" : "Contact person", country: bangla ? "জাতীয়তা / নিবন্ধনের দেশ" : "Nationality / country of registration",
        parent: bangla ? "প্রধান কার্যালয়ের দেশ" : "Parent company / head office country", phone: bangla ? "ফোন" : "Phone",
        email: "Email", address: bangla ? "ঠিকানা" : "Address", firm: bangla ? "আইনি প্রতিনিধি" : "Law firm / representative",
        counsel: bangla ? "প্রধান আইনজীবী" : "Lead lawyer",
      };
      return (bangla ? "পক্ষ " : "Party ") + (Number(party[1]) + 1) + " — " + labels[party[2]];
    }
    const labels: Record<string, string> = {
      kind: bangla ? "বিরোধের ধরন" : "Dispute category", loantype: bangla ? "ঋণের ধরন" : "Loan type",
      branch: bangla ? "ব্যাংকের শাখা" : "Bank branch", want: bangla ? "আলোচনার বিষয়" : "Topics for discussion",
      nature: bangla ? "বিরোধের বিবরণ" : "Dispute description", cur: bangla ? "মুদ্রা" : "Currency",
      amount: bangla ? "দাবির পরিমাণ" : "Amount in dispute", more: bangla ? "অতিরিক্ত তথ্য" : "Additional information",
      proc: bangla ? "চলমান কার্যক্রম" : "Proceedings under way", caseno: bangla ? "মামলা নম্বর ও আদালত" : "Case numbers and courts",
      nextdate: bangla ? "পরবর্তী তারিখ" : "Next hearing / deadline", nextwhat: bangla ? "তারিখের কার্যক্রম" : "Next date details",
      agree: bangla ? "মধ্যস্থতায় সম্মতি" : "Agreement to mediate", share: bangla ? "যোগাযোগের সম্মতি" : "Consent to contact other parties",
      mediator: bangla ? "মধ্যস্থতাকারী নির্বাচন" : "Mediator selection", medname: bangla ? "পছন্দের মধ্যস্থতাকারী" : "Preferred mediator",
      manner: bangla ? "মধ্যস্থতার পদ্ধতি" : "Mediation format", hybrid: bangla ? "অনলাইনে অংশগ্রহণকারী" : "Online attendees",
      language: bangla ? "মধ্যস্থতার ভাষা" : "Mediation language", langother: bangla ? "অন্যান্য ভাষা" : "Other language",
      days: bangla ? "সম্ভাব্য সময়" : "Expected duration", date1: bangla ? "পছন্দের তারিখ" : "Preferred date",
      dates: bangla ? "বিকল্প তারিখ" : "Alternative dates", time: bangla ? "শুরুর সময়" : "Start time",
      other: bangla ? "অন্যান্য প্রয়োজন" : "Other requirements", d1: bangla ? "তথ্যের সত্যতা ঘোষণা" : "Truth declaration",
      d2: bangla ? "আবেদনের শর্তাবলি স্বীকার" : "Request terms acknowledged", d3: bangla ? "তথ্য ব্যবহারের সম্মতি" : "Information-use consent",
      sign: bangla ? "স্বাক্ষর" : "Typed signature",
    };
    return labels[key] ?? key.replaceAll("_", " ");
  }

  function onlineAnswerValue(key: string, value: unknown, bangla: boolean): string {
    const translations: Record<string, Record<string, string>> = {
      type: { person: bangla ? "ব্যক্তি" : "Individual", business: bangla ? "ব্যবসা / কোম্পানি" : "Business / company", bank: bangla ? "ব্যাংক / ফাইন্যান্স কোম্পানি" : "Bank / finance company", government: bangla ? "সরকারি প্রতিষ্ঠান" : "Government body", other: bangla ? "অন্যান্য প্রতিষ্ঠান" : "Other organisation" },
      kind: { bizbank: bangla ? "ব্যবসা ও ব্যাংক / ফাইন্যান্স কোম্পানি" : "Business and bank / finance company", personbank: bangla ? "ব্যক্তি ও ব্যাংক / ফাইন্যান্স কোম্পানি" : "Individual and bank / finance company", b2b: bangla ? "ব্যবসা ও ব্যবসা" : "Business and business", p2p: bangla ? "ব্যক্তি ও ব্যক্তি" : "Individual and individual", b2g: bangla ? "ব্যবসা ও সরকার" : "Business and government", other: bangla ? "অন্যান্য" : "Other" },
      agree: { yes: bangla ? "সবাই সম্মত" : "Everyone has agreed", self: bangla ? "আবেদনকারী নিজে যোগাযোগ করবেন" : "Applicant will contact them", llca: bangla ? "এলএলসিএ যোগাযোগ করবে" : "LLCA is asked to contact them" },
      mediator: { agreed: bangla ? "মধ্যস্থতাকারী নির্ধারিত" : "Mediator agreed", open: bangla ? "এখনো নির্ধারিত নয়" : "Not yet agreed", appoint: bangla ? "এলএলসিএ নিয়োগ করবে" : "LLCA to appoint" },
      manner: { person: bangla ? "সরাসরি" : "In person", online: bangla ? "অনলাইনে" : "Online", hybrid: bangla ? "হাইব্রিড" : "Hybrid" },
      language: { bn: "বাংলা", en: "English", both: bangla ? "বাংলা ও ইংরেজি" : "Bangla and English", other: bangla ? "অন্যান্য" : "Other" },
      cur: { BDT: "BDT (Taka)", USD: "USD", other: bangla ? "অন্যান্য" : "Other" },
      time: { am: bangla ? "সকাল" : "Morning", pm: bangla ? "বিকেল" : "Afternoon", any: bangla ? "যেকোনো সময়" : "No preference" },
      days: { half: bangla ? "আধা দিন" : "Half a day", "1": "1 day", "2": "2 days", "3": bangla ? "৩ দিন বা বেশি" : "3 days or more", tbc: bangla ? "নিশ্চিত নয়" : "Not sure" },
      proc: { none: bangla ? "এখনো কিছু হয়নি" : "Nothing yet", notice: bangla ? "আইনি নোটিশ" : "Legal notice", artha: "Artha Rin suit", exec: bangla ? "জারি মামলা" : "Execution case", auction: bangla ? "বন্ধকি সম্পত্তির নিলাম" : "Mortgage auction", cheque: bangla ? "চেক মামলা" : "Cheque case", appeal: bangla ? "আপিল / রিভিশন / রিট" : "Appeal / revision / writ", court: bangla ? "অন্য আদালত মামলা" : "Other court case", abroad: bangla ? "বিদেশের আদালত মামলা" : "Foreign court case", arb: bangla ? "সালিশি (বাংলাদেশ)" : "Arbitration (Bangladesh)", arbabroad: bangla ? "সালিশি (বিদেশ)" : "Arbitration (abroad)" },
      want: { resched: bangla ? "পুনঃতফসিল / পুনর্গঠন" : "Rescheduling / restructuring", exit: bangla ? "এককালীন নিষ্পত্তি" : "One-time settlement", interest: bangla ? "সুদ / হিসাবের স্থিতি" : "Interest / account balance", security: bangla ? "বন্ধক / গ্যারান্টি / চেক" : "Mortgage / guarantee / cheque" },
      loantype: { term: bangla ? "মেয়াদি / প্রকল্প ঋণ" : "Term / project loan", working: bangla ? "চলতি মূলধন / CC / overdraft" : "Working capital / CC / overdraft", trade: bangla ? "LC / আমদানি / রপ্তানি অর্থায়ন" : "LC / import / export finance", workorder: bangla ? "কার্যাদেশের বিপরীতে ঋণ" : "Loan against work order", home: bangla ? "গৃহঋণ" : "Home loan", personal: bangla ? "ব্যক্তিগত / গাড়ি / কার্ড ঋণ" : "Personal / car / card loan", other: bangla ? "অন্যান্য" : "Other" },
    };
    const translationKey = /^p[0-5]_/.test(key) ? key.replace(/^p[0-5]_/, "") : key;
    if (Array.isArray(value)) return value.map((item) => translations[translationKey]?.[String(item)] ?? String(item)).join(", ");
    if (typeof value === "boolean") return value ? (bangla ? "হ্যাঁ" : "Yes") : (bangla ? "না" : "No");
    const raw = String(value ?? "");
    return translations[translationKey]?.[raw] ?? raw;
  }

  const statusLabel = (value: string) => {
    if (!bn) return value.replaceAll("_", " ");
    const map: Record<string, string> = {
      received: "গ্রহণ করা হয়েছে",
      screening: "প্রাথমিক যাচাই",
      awaiting_documents: "নথির অপেক্ষায়",
      awaiting_mutual_consent: "পারস্পরিক সম্মতির অপেক্ষায়",
      case_created: "কেস তৈরি হয়েছে",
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

  const queueTitle = queue === "online_mediation"
    ? (bn ? "অনলাইন মধ্যস্থতার আবেদন" : "Online mediation applications")
    : queue === "adr"
      ? (bn ? "ADR অনুরোধ" : "ADR requests")
    : queue === "mediation_applications"
      ? (bn ? "মধ্যস্থতার আবেদন" : "Mediation applications")
      : queue === "enquiries"
        ? (bn ? "সাধারণ যোগাযোগ" : "General enquiries")
        : (bn ? "ফি কোটেশন" : "Fee quotations");

  const queueDescription = queue === "online_mediation"
    ? (bn ? "ওয়েবসাইটে সরাসরি জমা দেওয়া পূর্ণাঙ্গ মধ্যস্থতার আবেদন পর্যালোচনা করুন।" : "Review complete mediation requests submitted through the website.")
    : queue === "mediation_applications"
      ? (bn ? "আবেদনকারীদের পূরণ করা PDF পর্যালোচনা ও পরিচালনা করুন।" : "Review completed application PDFs submitted by applicants.")
      : (bn ? "প্রাথমিক অনুরোধ, সাধারণ enquiry ও fee quote পরিচালনা করুন।" : "Review and manage ADR requests, general enquiries and fee quotations.");

  const isMediationApplications = queue === "mediation_applications";
  const isOnlineMediation = queue === "online_mediation";

  return <div className="admin-intake">
    <div className="dashboard-top">
      <div><span className="section-index">LLCA / INTAKE MANAGEMENT</span><h2>{queueTitle}</h2><p>{queueDescription}</p></div>
      <div className="intake-heading-actions"><span className="intake-total">{page?.total ?? "—"} {bn ? "টি রেকর্ড" : "records"}</span><button className="button button-outline" type="button" onClick={() => { setLoading(true); void load(); }} disabled={loading}>{loading ? (bn ? "লোড হচ্ছে…" : "Loading…") : (bn ? "রিফ্রেশ" : "Refresh")} ↻</button></div>
    </div>

    <div className="admin-queue-tabs" role="tablist" aria-label={bn ? "ইনটেক তালিকা" : "Intake queues"}>
      {(["online_mediation", "mediation_applications", "adr", "enquiries", "fee_quotes"] as Queue[]).map((item) => <button key={item} type="button" role="tab" aria-selected={queue === item} className={queue === item ? "active" : ""} onClick={() => changeQueue(item)}>
        {item === "online_mediation"
          ? (bn ? "অনলাইন আবেদন" : "Online applications")
          : item === "mediation_applications"
            ? (bn ? "PDF আবেদন" : "PDF applications")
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
            const subject = queue === "adr" || isOnlineMediation
              ? item.dispute_category?.replaceAll("_", " ")
              : queue === "enquiries"
                ? (item.subject || "General enquiry")
                : item.dispute_type?.replaceAll("_", " ");
            const detail = queue === "adr" || isOnlineMediation
              ? item.summary
              : queue === "enquiries"
                ? item.message
                : item.details;
            const claim = queue === "adr" || isOnlineMediation ? item.claim_amount_band : item.claim_amount_range;
            const applicationAnswers = onlineDetails[item.id]?.application_data?.answers;

            return <Fragment key={item.id}>
              <tr>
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
                <small>{isMediationApplications ? item.original_filename : queue === "adr" || isOnlineMediation ? (item.counterparty_name ?? "—") : item.organisation ?? "—"}</small>
                {isOnlineMediation && <button type="button" className="button button-outline button-small" onClick={() => void toggleOnlineDetails(item.id)} disabled={detailBusyId === item.id}>{detailBusyId === item.id ? (bn ? "লোড হচ্ছে…" : "Loading…") : expandedId === item.id ? (bn ? "বিস্তারিত বন্ধ করুন" : "Hide details") : (bn ? "সম্পূর্ণ আবেদন দেখুন" : "View full application")}</button>}
              </td>
              <td>
                {isMediationApplications
                  ? formatFileSize(item.size_bytes)
                  : queue === "enquiries"
                    ? (detail ? detail.slice(0, 130) + (detail.length > 130 ? "…" : "") : "—")
                    : (claim ?? "—")}
              </td>
              <td>{new Date(item.created_at).toLocaleDateString(locale === "bn" ? "bn-BD" : "en-GB")}</td>
              <td><span className="status-pill">{statusLabel(item.status)}</span><select aria-label={"Update status for " + item.reference} value={item.status} disabled={busyId === item.id || item.status === "case_created"} onChange={(event) => void updateStatus(item.id, event.target.value)}>{statusOptions[queue].map((value) => <option value={value} key={value}>{statusLabel(value)}</option>)}</select></td>
              </tr>
              {isOnlineMediation && expandedId === item.id && <tr><td colSpan={6}>
                <div style={{ padding: "18px", background: "#f7f5ef", border: "1px solid #d9d8d0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", flexWrap: "wrap", marginBottom: "14px" }}>
                    <strong>{bn ? "সম্পূর্ণ অনলাইন আবেদন" : "Full online application"} · {item.reference}</strong>
                    <span>{bn ? "পক্ষের সংখ্যা: " : "Parties: "}{item.party_count ?? "—"} · {String(item.language ?? "en").toUpperCase()}</span>
                  </div>
                  {applicationAnswers ? (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: "12px" }}>
                      {Object.entries(applicationAnswers)
                        .filter(([key, value]) => key !== "website" && value !== "" && value !== null && value !== undefined && value !== false && (!Array.isArray(value) || value.length > 0))
                        .map(([key, value]) => <div key={key} style={{ padding: "10px 12px", background: "#fff", border: "1px solid #e0ddd4", minWidth: 0 }}>
                          <strong style={{ display: "block", marginBottom: "4px", fontSize: "13px" }}>{onlineAnswerLabel(key, bn)}</strong>
                          <span style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontSize: "14px" }}>{onlineAnswerValue(key, value, bn)}</span>
                        </div>)}
                    </div>
                  ) : <p>{bn ? "বিস্তারিত লোড হচ্ছে…" : "Loading application details…"}</p>}
                </div>
              </td></tr>}
            </Fragment>;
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
