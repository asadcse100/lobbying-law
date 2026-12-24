"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/locale";
import { apiRequest, apiUrl } from "@/lib/api-client";

type CaseSummary = {
  id: number;
  reference: string;
  title: string;
  status: string;
  membership_role: string;
  registered_at: string | null;
  mediation_started_at: string | null;
};

type Consent = { decision: string; terms_version: string; terms_sha256: string; terms_snapshot: string; signed_at: string } | null;
type Hearing = {
  id: number;
  title: string;
  starts_at: string;
  duration_minutes: number;
  channel: string;
  venue_or_join_instructions: string | null;
  status: string;
};
type Document = {
  id: number;
  filename: string;
  document_type: string;
  size_bytes: number;
  scan_status: string;
  created_at: string;
};
type ActivityItem = { id: number; action: string; created_at: string };
type PortalDetail = CaseSummary & {
  activity: ActivityItem[];
  summary: string | null;
  dispute_category: string;
  claim_amount_band: string | null;
  parties: Array<{ name: string; party_type: string; organization: string | null }>;
  consent: Consent;
  consent_terms: { version: string; en: string; bn: string } | null;
  hearings: Hearing[];
  documents: Document[];
  mediator_conflict_declared: boolean | null;
  mediator_appointment_status: string | null;
  outcome: { outcome_type: string; outcome_summary: string; agreement_reference: string | null; closed_at: string } | null;
};

export default function PortalWorkspace({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const router = useRouter();
  const [cases, setCases] = useState<CaseSummary[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [detail, setDetail] = useState<PortalDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [conflictStatement, setConflictStatement] = useState("");
  const [fileName, setFileName] = useState("");
  const [accountRole, setAccountRole] = useState("");

  const loadCases = useCallback(async () => {
    try {
      const result = await apiRequest<{ data: CaseSummary[] }>("/api/v1/portal/cases");
      setCases(result.data);
      setActiveId(result.data[0]?.id ?? null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load your cases.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{ data: { user: { role: string } } }>("/api/v1/auth/me")
      .then(({ data }) => { if (active) setAccountRole(data.user.role); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{ data: CaseSummary[] }>("/api/v1/portal/cases")
      .then((result) => {
        if (active) {
          setCases(result.data);
          setActiveId(result.data[0]?.id ?? null);
        }
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load your cases.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!activeId) return;

    let active = true;
    apiRequest<{ data: PortalDetail }>("/api/v1/portal/cases/" + activeId)
      .then((result) => {
        if (active) {
          setDetail(result.data);
          setError("");
        }
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load the case.");
      })
      .finally(() => {
        if (active) setDetailLoading(false);
      });

    return () => { active = false; };
  }, [activeId]);

  async function refreshDetail() {
    if (!activeId) return;
    const result = await apiRequest<{ data: PortalDetail }>("/api/v1/portal/cases/" + activeId);
    setDetail(result.data);
    await loadCases();
  }

  async function recordConsent(decision: "granted" | "declined") {
    if (!activeId) return;
    setBusy(true);
    setError("");
    try {
      await apiRequest("/api/v1/portal/cases/" + activeId + "/consent", {
        method: "POST",
        body: { decision },
        csrf: true,
      });
      await refreshDetail();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to record consent.");
    } finally {
      setBusy(false);
    }
  }

  async function submitConflict(declaration: "no_conflict" | "conflict_identified") {
    if (!activeId) return;
    setBusy(true);
    setError("");
    try {
      await apiRequest("/api/v1/portal/cases/" + activeId + "/conflict-declaration", {
        method: "POST",
        body: { declaration, statement: conflictStatement },
        csrf: true,
      });
      await refreshDetail();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to submit conflict declaration.");
    } finally {
      setBusy(false);
    }
  }

  async function acceptAppointment() {
    if (!activeId) return;
    setBusy(true);
    setError("");
    try {
      await apiRequest("/api/v1/portal/cases/" + activeId + "/appointment/accept", {
        method: "POST",
        body: {},
        csrf: true,
      });
      await refreshDetail();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to accept the appointment.");
    } finally {
      setBusy(false);
    }
  }


  async function declineAppointment() {
    if (!activeId || !window.confirm(bn ? "এই মধ্যস্থতা নিয়োগ প্রস্তাব প্রত্যাখ্যান করবেন?" : "Decline this mediator appointment proposal?")) return;
    setBusy(true);
    setError("");
    try {
      await apiRequest("/api/v1/portal/cases/" + activeId + "/appointment/decline", {
        method: "POST",
        body: {},
        csrf: true,
      });
      setNotice(bn ? "প্রস্তাব প্রত্যাখ্যান করা হয়েছে। কেস থেকে আপনার প্রবেশাধিকার বন্ধ হয়েছে।" : "The proposal was declined and your access to this case has ended.");
      await loadCases();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to decline the appointment.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadDocument(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeId) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    setBusy(true);
    setError("");
    try {
      await apiRequest("/api/v1/portal/cases/" + activeId + "/documents", {
        method: "POST",
        body: formData,
        csrf: true,
      });
      form.reset();
      setFileName("");
      await refreshDetail();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to upload the document.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try {
      await apiRequest("/api/v1/auth/logout", { method: "POST", csrf: true });
    } finally {
      router.push("/" + locale + (accountRole === "mediator" ? "/mediator/login" : "/client/login"));
    }
  }

  const statusLabel = (value: string) => {
    const words = value.replaceAll("_", " ");
    if (!bn) return words;
    const labels: Record<string, string> = {
      consent_pending: "সম্মতির অপেক্ষায়",
      registered: "নিবন্ধিত",
      mediator_selection: "মধ্যস্থতাকারী নির্বাচন",
      mediator_appointed: "মধ্যস্থতাকারী নিযুক্ত",
      scheduled: "শুনানি নির্ধারিত",
      under_mediation: "মধ্যস্থতা চলছে",
      settled: "সমঝোতা হয়েছে",
      closed: "বন্ধ",
      withdrawn: "প্রত্যাহার",
      completed: "সম্পন্ন",
      cancelled: "বাতিল",
      granted: "সম্মতি দিয়েছেন",
      declined: "সম্মতি দেননি",
      proposed: "প্রস্তাবিত",
      accepted: "গৃহীত",
    };
    return labels[value] ?? words;
  };

  const progressStages = bn
    ? ["অনুরোধ ও যাচাই", "লিখিত সম্মতি ও নিবন্ধন", "মধ্যস্থতাকারী নিয়োগ", "সেশন ও মধ্যস্থতা", "ফলাফল নথিভুক্ত"]
    : ["Request & screening", "Consent & registration", "Mediator appointment", "Sessions & mediation", "Outcome recorded"];
  const progressIndex = (status: string) => {
    if (["settled", "partially_settled", "not_settled", "closed", "withdrawn"].includes(status)) return 4;
    if (["mediator_appointed", "scheduled", "under_mediation"].includes(status)) return 3;
    if (["registered", "mediator_selection"].includes(status)) return 2;
    if (status === "consent_pending") return 1;
    return 0;
  };
  const activityLabel = (action: string) => {
    const labels: Record<string, [string, string]> = {
      "case_consent.recorded": ["একটি পক্ষ সম্মতি জমা দিয়েছে", "Party consent recorded"],
      "mediator.conflict_declaration_submitted": ["মধ্যস্থতাকারীর নিরপেক্ষতা ঘোষণা নথিভুক্ত", "Mediator declaration recorded"],
      "mediation_case.institution_consent_recorded": ["প্রাতিষ্ঠানিক সম্মতি নথিভুক্ত", "Institutional consent recorded"],
      "mediation_case.registered": ["কেস নিবন্ধিত", "Case registered"],
      "mediation_case.commenced": ["মধ্যস্থতা শুরু হয়েছে", "Mediation commenced"],
      "mediator.appointment_proposed": ["মধ্যস্থতাকারী নিয়োগের প্রস্তাব", "Mediator appointment proposed"],
      "mediator.appointment_accepted": ["মধ্যস্থতাকারী নিয়োগ গ্রহণ করেছেন", "Mediator appointment accepted"],
      "mediator.appointment_declined": ["নিয়োগ প্রস্তাব প্রত্যাখ্যাত", "Appointment proposal declined"],
      "mediator.appointment_ended": ["মধ্যস্থতাকারীর নিয়োগ সমাপ্ত", "Mediator appointment ended"],
      "case_hearing.scheduled": ["সেশন নির্ধারিত", "Session scheduled"],
      "case_hearing.status_updated": ["সেশনের অবস্থা হালনাগাদ", "Session status updated"],
      "mediation_case.outcome_recorded": ["কেসের ফলাফল নথিভুক্ত", "Case outcome recorded"]
    };
    const pair = labels[action];
    return pair ? pair[bn ? 0 : 1] : (bn ? "কেস আপডেট" : "Case update");
  };

  const roleLabel = (value: string) => {
    if (!bn) return value.replaceAll("_", " ");
    const roles: Record<string, string> = {
      bank_representative: "ব্যাংক প্রতিনিধি",
      finance_company_representative: "ফাইন্যান্স কোম্পানি প্রতিনিধি",
      borrower: "ঋণগ্রহীতা",
      authorised_representative: "অনুমোদিত প্রতিনিধি",
      mediator: "মধ্যস্থতাকারী",
    };
    return roles[value] ?? value;
  };

  if (loading) {
    return <div className="portal-state"><p>{bn ? "আপনার কেস লোড হচ্ছে…" : "Loading your case workspace…"}</p></div>;
  }

  if (error && cases.length === 0) {
    return <div className="portal-state">
      <p className="form-error">{error}</p>
      <p>{bn ? "আপনার আমন্ত্রিত কেস দেখতে সাইন ইন করুন এবং MFA সম্পন্ন করুন।" : "Sign in and complete authenticator MFA to access your invited cases."}</p>
      <div className="hero-buttons">
        <Link className="button" href={"/" + locale + (accountRole === "mediator" ? "/mediator/login" : "/client/login")}>{bn ? "সাইন ইন" : "Sign in"} ↗</Link>
        <button className="button button-outline" type="button" onClick={() => void loadCases()}>{bn ? "আবার চেষ্টা করুন" : "Try again"}</button>
      </div>
    </div>;
  }

  return <div className="portal-workspace">
    <div className="portal-workspace-head">
      <div className="portal-workspace-heading">
        <span className="section-index">LLCA / CONFIDENTIAL CASE ACCESS</span>
        <h2>{bn ? "আপনার কেসসমূহ" : "Your case workspace"}</h2>
        <p>{bn ? "আপনি কেবল আমন্ত্রণ ও অনুমোদনপ্রাপ্ত কেস দেখতে পারবেন।" : "Only cases for which you hold an accepted, active invitation are shown."}</p>
      </div>
      <div className="portal-workspace-actions">
        {["client", "bank_representative", "finance_company_representative", "borrower", "authorised_representative"].includes(accountRole) && <Link className="button button-outline portal-documents-entry" href={"/" + locale + "/portal/documents"}>{bn ? "আমার ডকুমেন্ট ভল্ট" : "Open my document vault"} ↗</Link>}
        <button type="button" className="button button-outline" onClick={signOut}>{bn ? "সাইন আউট" : "Sign out"}</button>
      </div>
    </div>

    {error && <p className="form-error" role="alert">{error}</p>}

    {cases.length === 0 ? (
      <div className="portal-empty">
        <strong>{bn ? "এখনো কোনো কেস অ্যাক্সেস নেই" : "No cases have been assigned to this account"}</strong>
        <p>{bn ? "LLCA যাচাইকৃত আমন্ত্রণ পাঠালে এখানে কেস দেখা যাবে।" : "An LLCA case manager must send and you must accept a case-specific invitation before it appears here."}</p>
      </div>
    ) : (
      <div className="portal-workspace-grid">
        <aside className="portal-case-directory" aria-label={bn ? "কেস তালিকা" : "Your cases"}>
          <div className="portal-case-directory-head">
            <div>
              <span className="section-index">{bn ? "কেস ডিরেক্টরি" : "CASE DIRECTORY"}</span>
              <h3>{bn ? "আমার কেস" : "My cases"}</h3>
            </div>
            <span className="portal-case-count">{String(cases.length).padStart(2, "0")}</span>
          </div>
          <div className="portal-case-list">
            {cases.map((item) => <button
              type="button"
              key={item.id}
              className={activeId === item.id ? "portal-case-choice active" : "portal-case-choice"}
              onClick={() => { setDetailLoading(true); setActiveId(item.id); }}
              aria-current={activeId === item.id ? "true" : undefined}
            >
              <strong>{item.reference}</strong>
              <span>{item.title}</span>
              <small>{statusLabel(item.status)}</small>
            </button>)}
          </div>
          <div className="portal-directory-note">
            <span aria-hidden="true">i</span>
            <p>{bn ? "শুধু আপনার গৃহীত ও সক্রিয় আমন্ত্রণের কেস এখানে দেখানো হয়।" : "Only cases with an accepted, active invitation are shown in this directory."}</p>
          </div>
        </aside>

        <section className="portal-case-detail" aria-live="polite">
          {detailLoading || !detail ? <p>{bn ? "কেস তথ্য লোড হচ্ছে…" : "Loading case details…"}</p> : <>
            <div className="portal-case-title">
              <div>
                <span className="section-index">{detail.reference}</span>
                <h3>{detail.title}</h3>
                <span className="status-pill">{statusLabel(detail.status)}</span>
                {detail.mediation_started_at && <small className="portal-muted">{bn ? "মধ্যস্থতা শুরু" : "Mediation commenced"}: {new Date(detail.mediation_started_at).toLocaleString(bn ? "bn-BD" : "en-GB")}</small>}
              </div>
              <div className="portal-case-tools">
                <span className="portal-role">{roleLabel(detail.membership_role)}</span>
                <button type="button" className="button button-outline portal-print-button" onClick={() => window.print()}>{bn ? "Progress Report প্রিন্ট / PDF" : "Print / Save progress report"} ↗</button>
              </div>
            </div>

            <section className="portal-progress-card" aria-label={bn ? "কেসের অগ্রগতি" : "Case progress"}>
              <div className="portal-progress-heading">
                <div><span className="section-index">{bn ? "CASE PROGRESS" : "CASE PROGRESS"}</span><h4>{bn ? "প্রক্রিয়ার বর্তমান ধাপ" : "Current process stage"}</h4></div>
                <span className="status-pill">{statusLabel(detail.status)}</span>
              </div>
              <ol className="portal-progress-steps">
                {progressStages.map((stage, index) => {
                  const current = progressIndex(detail.status);
                  const complete = index < current;
                  return <li className={complete ? "is-complete" : index === current ? "is-current" : ""} key={stage}>
                    <span className="portal-progress-dot">{complete ? "✓" : String(index + 1).padStart(2, "0")}</span>
                    <span>{stage}</span>
                  </li>;
                })}
              </ol>
              <div className="portal-progress-dates">
                {detail.registered_at && <span>{bn ? "নিবন্ধন" : "Registered"}: {new Date(detail.registered_at).toLocaleString(bn ? "bn-BD" : "en-GB")}</span>}
                {detail.mediation_started_at && <span>{bn ? "মধ্যস্থতা শুরু" : "Mediation commenced"}: {new Date(detail.mediation_started_at).toLocaleString(bn ? "bn-BD" : "en-GB")}</span>}
              </div>
              <p className="portal-report-note">{bn ? "এই প্রতিবেদনটি আপনার অ্যাকাউন্টে অনুমোদিত তথ্যের ভিত্তিতে তৈরি। অভ্যন্তরীণ নোট বা সীমাবদ্ধ নথি এতে অন্তর্ভুক্ত নয়।" : "This report uses information authorised for your account. Internal notes and restricted documents are excluded."}</p>
            </section>

            <section className="portal-activity-card">
              <div className="portal-progress-heading"><div><span className="section-index">{bn ? "CASE UPDATES" : "CASE UPDATES"}</span><h4>{bn ? "কেসের কার্যক্রম ও নোটিশ" : "Case activity & updates"}</h4></div><span className="portal-update-count">{detail.activity.length}</span></div>
              {detail.activity.length ? <ol className="portal-activity-list">
                {detail.activity.map((item) => <li key={item.id}><span className="portal-activity-mark" /><div><strong>{activityLabel(item.action)}</strong><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleString(bn ? "bn-BD" : "en-GB")}</time></div></li>)}
              </ol> : <p className="portal-muted">{bn ? "এখনো কোনো প্রকাশযোগ্য আপডেট নেই।" : "No client-visible updates have been recorded yet."}</p>}
            </section>

            {detail.summary && <div className="portal-section">
              <h4>{bn ? "বিরোধের সারসংক্ষেপ" : "Dispute summary"}</h4>
              <p>{detail.summary}</p>
              <small>{bn ? "দাবির পরিসর" : "Claim band"}: {detail.claim_amount_band ?? "—"}</small>
            </div>}

            <div className="portal-section">
              <h4>{bn ? "সংশ্লিষ্ট পক্ষসমূহ" : "Case parties"}</h4>
              <div className="portal-parties">
                {detail.parties.map((party, index) => <div key={party.name + index}>
                  <strong>{party.name}</strong>
                  <span>{party.organization ?? roleLabel(party.party_type)}</span>
                </div>)}
              </div>
            </div>

            {detail.membership_role !== "mediator" && detail.status === "consent_pending" && !detail.consent && (
              <div className="portal-action-panel">
                <h4>{bn ? "মধ্যস্থতায় লিখিত সম্মতি" : "Mediation consent"}</h4>
                {detail.consent_terms ? <>
                  <p>{bn ? detail.consent_terms.bn : detail.consent_terms.en}</p>
                  <small>{bn ? "শর্তের সংস্করণ" : "Terms version"}: {detail.consent_terms.version}</small>
                  <div className="portal-actions">
                    <button className="button" type="button" disabled={busy} onClick={() => void recordConsent("granted")}>{bn ? "আমি সম্মতি দিচ্ছি" : "I consent to mediation"}</button>
                    <button className="button button-outline" type="button" disabled={busy} onClick={() => void recordConsent("declined")}>{bn ? "আমি সম্মতি দিচ্ছি না" : "I do not consent"}</button>
                  </div>
                </> : <p>{bn ? "অনুমোদিত সম্মতি-শর্ত এখনো প্রকাশ করা হয়নি। কেস ম্যানেজারের সঙ্গে যোগাযোগ করুন।" : "Approved electronic-consent wording is not available yet. Contact the case manager."}</p>}
              </div>
            )}

            {detail.consent && <div className="portal-notice-line">
              <strong>{bn ? "আপনার সর্বশেষ সম্মতি" : "Your latest consent"}:</strong> {statusLabel(detail.consent.decision)} · {new Date(detail.consent.signed_at).toLocaleString(bn ? "bn-BD" : "en-GB")}
              <details className="portal-consent-evidence">
                <summary>{bn ? "স্বাক্ষরিত সম্মতির শর্ত দেখুন" : "View the consent terms you signed"}</summary>
                <p>{detail.consent.terms_snapshot}</p>
                <small>{detail.consent.terms_version} · SHA-256 {detail.consent.terms_sha256}</small>
              </details>
            </div>}

            {detail.membership_role === "mediator" && detail.mediator_conflict_declared === false && (
              <div className="portal-action-panel">
                <h4>{bn ? "স্বার্থের সংঘাত ঘোষণা" : "Mediator conflict declaration"}</h4>
                <p>{bn ? "কেসের পক্ষসমূহ দেখে আপনার নিরপেক্ষতা বা স্বাধীনতায় কোনো প্রকৃত বা সম্ভাব্য সংঘাত আছে কি না ঘোষণা করুন।" : "After reviewing the limited party information, declare whether any actual or potential conflict may affect your independence or impartiality."}</p>
                <label className="portal-field">{bn ? "প্রয়োজন হলে সংক্ষিপ্ত ব্যাখ্যা" : "Brief explanation if a conflict exists"}
                  <textarea value={conflictStatement} onChange={(event) => setConflictStatement(event.target.value)} rows={3} maxLength={3000} />
                </label>
                <div className="portal-actions">
                  <button className="button" type="button" disabled={busy} onClick={() => void submitConflict("no_conflict")}>{bn ? "কোনো সংঘাত নেই" : "No conflict identified"}</button>
                  <button className="button button-outline" type="button" disabled={busy} onClick={() => void submitConflict("conflict_identified")}>{bn ? "সংঘাত রয়েছে" : "Conflict identified"}</button>
                </div>
              </div>
            )}

            {detail.membership_role === "mediator" && detail.mediator_appointment_status === "proposed" && (
              <div className="portal-action-panel">
                <h4>{bn ? "মধ্যস্থতাকারী নিয়োগ প্রস্তাব" : "Mediator appointment proposal"}</h4>
                <p>{bn ? "আপনার no-conflict declaration-এর পর LLCA আপনাকে নিয়োগের প্রস্তাব দিয়েছে। নিয়োগ গ্রহণ করলে কেসের অনুমোদিত তথ্য ও নথিতে প্রবেশাধিকার পাবেন।" : "LLCA has proposed your appointment after your no-conflict declaration. Accepting confirms the appointment and enables the appropriate case access."}</p>
                <div className="portal-actions">
                  <button className="button" type="button" disabled={busy} onClick={() => void acceptAppointment()}>{bn ? "নিয়োগ গ্রহণ করুন" : "Accept appointment"} ↗</button>
                  <button className="button button-outline" type="button" disabled={busy} onClick={() => void declineAppointment()}>{bn ? "প্রস্তাব প্রত্যাখ্যান" : "Decline proposal"}</button>
                </div>
              </div>
            )}

            {detail.outcome && <div className="portal-action-panel">
              <h4>{bn ? "কেসের ফলাফল" : "Case outcome"}</h4>
              <strong>{statusLabel(detail.outcome.outcome_type)}</strong>
              <p>{detail.outcome.outcome_summary}</p>
              {detail.outcome.agreement_reference && <small>{bn ? "সমঝোতা চুক্তির reference" : "Settlement agreement reference"}: {detail.outcome.agreement_reference}</small>}
              <small>{bn ? "সমাপ্তির তারিখ" : "Closed"}: {new Date(detail.outcome.closed_at).toLocaleString(bn ? "bn-BD" : "en-GB")}</small>
            </div>}

            {detail.hearings.length > 0 && <div className="portal-section">
              <h4>{bn ? "শুনানি ও সেশন" : "Hearings and sessions"}</h4>
              <div className="portal-record-list">
                {detail.hearings.map((hearing) => <article key={hearing.id}>
                  <strong>{hearing.title}</strong>
                  <span>{new Date(hearing.starts_at).toLocaleString(bn ? "bn-BD" : "en-GB")} · {hearing.duration_minutes} min · {hearing.channel.replaceAll("_", " ")}</span>
                  <small>{statusLabel(hearing.status)}</small>
                  {hearing.venue_or_join_instructions && <p>{hearing.venue_or_join_instructions}</p>}
                </article>)}
              </div>
            </div>}

            {detail.membership_role !== "mediator" || detail.mediator_appointment_status === "accepted" ? <div className="portal-section">
              <h4>{bn ? "নিরাপদ কেস নথি" : "Secure case documents"}</h4>
              <p className="portal-muted">{bn ? "নথি private storage-এ থাকে; ডাউনলোডের আগে প্রতিবার আপনার case access যাচাই হয়।" : "Documents remain in private storage. Case access is checked for each download."}</p>
              {detail.documents.length > 0 ? <div className="portal-record-list">
                {detail.documents.map((document) => <article key={document.id}>
                  <strong>{document.filename}</strong>
                  <span>{document.document_type.replaceAll("_", " ")} · {(document.size_bytes / 1024 / 1024).toFixed(2)} MB</span>
                  <a className="text-link" href={apiUrl("/api/v1/portal/cases/" + detail.id + "/documents/" + document.id + "/download")}>{bn ? "নিরাপদে ডাউনলোড" : "Secure download"} ↗</a>
                </article>)}
              </div> : <p>{bn ? "এখনো কোনো case document প্রকাশ করা হয়নি।" : "No case-member documents are available yet."}</p>}
              {detail.registered_at ? <form className="portal-upload" onSubmit={uploadDocument}>
                <label>{bn ? "নথি আপলোড (সর্বোচ্চ ২০ MB)" : "Upload a document (maximum 20 MB)"}
                  <input name="document" type="file" required accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png" onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")} />
                </label>
                <select name="document_type" defaultValue="supporting" aria-label={bn ? "নথির ধরন" : "Document type"}>
                  <option value="supporting">{bn ? "সহায়ক নথি" : "Supporting document"}</option>
                  <option value="submission">{bn ? "লিখিত উপস্থাপনা" : "Submission"}</option>
                  <option value="correspondence">{bn ? "যোগাযোগ" : "Correspondence"}</option>
                  <option value="settlement_agreement">{bn ? "সমঝোতা চুক্তি" : "Settlement agreement"}</option>
                  <option value="other">{bn ? "অন্যান্য" : "Other"}</option>
                </select>
                {fileName && <small>{fileName}</small>}
                <button className="button" type="submit" disabled={busy}>{busy ? (bn ? "আপলোড/স্ক্যান হচ্ছে…" : "Uploading and scanning…") : (bn ? "নথি আপলোড করুন" : "Upload document")} ↗</button>
                <small>{bn ? "ফাইল malware scan পাস না করলে সংরক্ষণ বা প্রকাশ করা হবে না।" : "Files are not stored or released unless malware scanning passes."}</small>
              </form> : <p className="portal-muted">{bn ? "কেস নিবন্ধনের পর নথি আপলোড/ডাউনলোড চালু হবে।" : "Document exchange opens after formal case registration."}</p>}
            </div> : <div className="portal-notice-line">{bn ? "নিয়োগ গ্রহণের আগে মধ্যস্থতাকারী কেস নথি দেখতে পারবেন না।" : "Case documents remain unavailable to the mediator until the appointment is accepted."}</div>}
          </>}
        </section>
      </div>
    )}
  </div>;
}
