"use client";

import { FormEvent, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { apiRequest, apiUrl } from "@/lib/api-client";

type Paginator<T> = { data: T[]; current_page: number; last_page: number; total: number };

type IntakeRequest = {
  id: number;
  source_type: "adr_request" | "online_mediation_application";
  reference: string;
  applicant_name: string;
  applicant_type: string;
  organisation: string | null;
  dispute_category: string;
  claim_amount_band: string | null;
  summary: string;
  status: string;
  counterparty_name: string | null;
  party_count: number;
};

type CaseRow = { id: number; reference: string; title: string; status: string };
type Organization = { id: number; name: string; type: string; registration_number: string | null };
type Party = {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  contact_locked: boolean;
  party_type: string;
  is_institution: boolean;
  consent_required: boolean;
  organization: string | null;
  latest_consent: { decision: string; terms_version: string; terms_sha256: string; terms_snapshot: string; signed_at: string } | null;
};
type Member = {
  id: number;
  user_id: number;
  name: string;
  email: string;
  role: string;
  accepted_at: string | null;
  revoked_at: string | null;
  access_level: string;
  invitation_expires_at: string | null;
  invitation_status: "pending" | "expired" | "accepted" | "revoked" | null;
};
type Conflict = { mediator_user_id: number; mediator_name: string; declaration: string; statement: string | null; declared_at: string };
type Appointment = { id: number; mediator_user_id: number; mediator_name: string; status: string; accepted_at: string | null; appointed_at: string | null };
type Hearing = { id: number; title: string; starts_at: string; duration_minutes: number; channel: string; venue_or_join_instructions: string | null; status: string; internal_notes: string | null };
type Document = { id: number; filename: string; document_type: string; visibility: string; scan_status: string; size_bytes: number; uploaded_by: string; created_at: string };
type AuditEvent = { id: number; actor: string | null; action: string; before: Record<string, unknown> | null; after: Record<string, unknown> | null; ip_address: string | null; created_at: string };

type CaseDetail = CaseRow & {
  summary: string;
  dispute_category: string;
  claim_amount_band: string | null;
  registered_at: string | null;
  mediation_started_at: string | null;
  institution_consent_at: string | null;
  institution_consent_reference: string | null;
  requires_institutional_consent: boolean;
  source_intake_type: "adr_request" | "online_mediation_application" | null;
  source_intake_reference: string | null;
  parties: Party[];
  members: Member[];
  conflict_declarations: Conflict[];
  appointments: Appointment[];
  hearings: Hearing[];
  documents: Document[];
  outcome: { outcome_type: string; outcome_summary: string; agreement_reference: string | null; recorded_by: string | null; closed_at: string } | null;
};

const CASE_MANAGEMENT_TABS = [
  { id: "case-register", en: "Case Register", bn: "কেস রেজিস্টার", permission: "cases.view" },
  { id: "case-file", en: "Create Case", bn: "কেস তৈরি", permission: "cases.file" },
  { id: "case-organisations", en: "Organisations", bn: "প্রতিষ্ঠান", permission: "cases.manage" },
  { id: "case-parties", en: "Parties & Consent", bn: "পক্ষ ও সম্মতি", permission: "cases.view" },
  { id: "case-registration", en: "Registration", bn: "নিবন্ধন", permission: "cases.manage" },
  { id: "case-invitations", en: "Invitations & Access", bn: "আমন্ত্রণ ও প্রবেশাধিকার", permission: "cases.manage" },
  { id: "case-mediators", en: "Mediator Appointment", bn: "মধ্যস্থতাকারী নিয়োগ", permission: "mediators.manage" },
  { id: "case-commencement", en: "Commencement", bn: "মধ্যস্থতা শুরু", permission: "cases.manage" },
  { id: "case-hearings", en: "Hearings", bn: "শুনানি", permission: "calendar.manage" },
  { id: "case-documents", en: "Documents & Audit", bn: "নথি ও অডিট", permission: "cases.documents.manage" },
  { id: "case-closure", en: "Outcome & Closure", bn: "ফলাফল ও সমাপ্তি", permission: "cases.manage" },
] as const;

const CASE_MANAGEMENT_SEGMENTS = new Set([
  "case-register",
  "case-file",
  "case-organisations",
  "case-parties",
  "case-registration",
  "case-invitations",
  "case-mediators",
  "case-commencement",
  "case-hearings",
  "case-documents",
  "case-closure",
]);

function subscribeToCaseSegment(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function getCaseSegmentSnapshot() {
  const segment = window.location.hash.replace(/^#/, "");
  return CASE_MANAGEMENT_SEGMENTS.has(segment) ? segment : "case-register";
}

function getCaseSegmentServerSnapshot() {
  return "case-register";
}

export default function AdminCaseManagement({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const activeSegment = useSyncExternalStore(subscribeToCaseSegment, getCaseSegmentSnapshot, getCaseSegmentServerSnapshot);
  useEffect(() => {
    const target = document.getElementById(activeSegment);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [activeSegment]);
  const [cases, setCases] = useState<CaseRow[]>([]);
  const [intake, setIntake] = useState<IntakeRequest[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [detail, setDetail] = useState<CaseDetail | null>(null);
  const [audit, setAudit] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [inviteRole, setInviteRole] = useState("borrower");
  const [selectedIntakeKey, setSelectedIntakeKey] = useState("");
  const [permissions, setPermissions] = useState<string[]>([]);
  const [casePage, setCasePage] = useState(1);
  const [caseLastPage, setCaseLastPage] = useState(1);
  const [caseTotal, setCaseTotal] = useState(0);
  const [caseSearch, setCaseSearch] = useState("");
  const [caseQuery, setCaseQuery] = useState("");
  const [caseStatus, setCaseStatus] = useState("");
  const [intakePage, setIntakePage] = useState(1);
  const [intakeLastPage, setIntakeLastPage] = useState(1);
  const [intakeSearch, setIntakeSearch] = useState("");
  const [intakeQuery, setIntakeQuery] = useState("");
  const [organisationPage, setOrganisationPage] = useState(1);
  const [organisationLastPage, setOrganisationLastPage] = useState(1);
  const [organisationSearch, setOrganisationSearch] = useState("");
  const [organisationQuery, setOrganisationQuery] = useState("");
  const [editingHearingId, setEditingHearingId] = useState<number | null>(null);

  const canManageCases = permissions.includes("cases.manage");
  const canFileCases = permissions.includes("cases.file") || canManageCases;
  const canManageMediators = permissions.includes("mediators.manage");
  const canManageHearings = permissions.includes("calendar.manage");
  const canManageDocuments = permissions.includes("cases.documents.manage");
  const selectedIntake = intake.find((item) => selectedIntakeKey === item.source_type + ":" + item.id) ?? null;

  async function loadWorkspace(options: {
    casePage?: number; caseQuery?: string; caseStatus?: string;
    intakePage?: number; intakeQuery?: string;
    organisationPage?: number; organisationQuery?: string;
  } = {}) {
    const nextCasePage = options.casePage ?? casePage;
    const nextCaseQuery = options.caseQuery ?? caseQuery;
    const nextCaseStatus = options.caseStatus ?? caseStatus;
    const nextIntakePage = options.intakePage ?? intakePage;
    const nextIntakeQuery = options.intakeQuery ?? intakeQuery;
    const nextOrganisationPage = options.organisationPage ?? organisationPage;
    const nextOrganisationQuery = options.organisationQuery ?? organisationQuery;
    const query = (page: number, search: string) => {
      const params = new URLSearchParams({ page: String(page) });
      if (search.trim()) params.set("search", search.trim());
      return params.toString();
    };

    const caseParams = new URLSearchParams({ page: String(nextCasePage) });
    if (nextCaseQuery.trim()) caseParams.set("search", nextCaseQuery.trim());
    if (nextCaseStatus) caseParams.set("status", nextCaseStatus);

    const [caseResult, intakeResult, orgResult] = await Promise.all([
      apiRequest<{ data: Paginator<CaseRow> }>("/api/v1/admin/cases?" + caseParams.toString()),
      apiRequest<{ data: Paginator<IntakeRequest> }>("/api/v1/admin/cases/eligible-intake-requests?" + query(nextIntakePage, nextIntakeQuery)),
      apiRequest<{ data: Paginator<Organization> }>("/api/v1/admin/organizations?" + query(nextOrganisationPage, nextOrganisationQuery)),
    ]);

    const caseData = caseResult.data;
    const intakeData = intakeResult.data;
    const organisationData = orgResult.data;
    setCases(caseData.data);
    setCaseLastPage(caseData.last_page);
    setCaseTotal(caseData.total);
    setIntake(intakeData.data);
    setIntakeLastPage(intakeData.last_page);
    setOrganizations(organisationData.data);
    setOrganisationLastPage(organisationData.last_page);
    const nextActiveId = activeId && caseData.data.some((item) => item.id === activeId)
      ? activeId
      : caseData.data[0]?.id ?? null;
    if (nextActiveId !== activeId) {
      setDetail(null);
      setAudit([]);
      setDetailLoading(Boolean(nextActiveId));
    }
    setActiveId(nextActiveId);
  }

  useEffect(() => {
    let active = true;
    apiRequest<{ data: { user: { permissions: string[] } } }>("/api/v1/auth/me")
      .then((result) => {
        if (!active) return;
        const granted = result.data.user.permissions ?? [];
        setPermissions(granted);
        if (!granted.includes("cases.manage") && granted.includes("mediators.manage")) {
          setInviteRole("mediator");
        }
      })
      .catch(() => { if (active) setPermissions([]); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const loadInitialWorkspace = async () => {
      const query = (page: number) => new URLSearchParams({ page: String(page) }).toString();
      const [caseResult, intakeResult, orgResult] = await Promise.all([
        apiRequest<{ data: Paginator<CaseRow> }>("/api/v1/admin/cases?" + query(1)),
        apiRequest<{ data: Paginator<IntakeRequest> }>("/api/v1/admin/cases/eligible-intake-requests?" + query(1)),
        apiRequest<{ data: Paginator<Organization> }>("/api/v1/admin/organizations?" + query(1)),
      ]);
      if (!active) return;

      setCases(caseResult.data.data);
      setCaseLastPage(caseResult.data.last_page);
      setCaseTotal(caseResult.data.total);
      setIntake(intakeResult.data.data);
      setIntakeLastPage(intakeResult.data.last_page);
      setOrganizations(orgResult.data.data);
      setOrganisationLastPage(orgResult.data.last_page);
      const firstCaseId = caseResult.data.data[0]?.id ?? null;
      setActiveId(firstCaseId);
      setDetailLoading(Boolean(firstCaseId));
    };

    loadInitialWorkspace()
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load case management.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!activeId) return;
    let active = true;
    setDetailLoading(true);
    setDetailError("");
    Promise.all([
      apiRequest<{ data: CaseDetail }>("/api/v1/admin/cases/" + activeId),
      apiRequest<{ data: AuditEvent[] }>("/api/v1/admin/cases/" + activeId + "/audit"),
    ]).then(([caseResult, auditResult]) => {
      if (!active) return;
      setDetail(caseResult.data);
      setAudit(auditResult.data);
      setError("");
      setDetailError("");
    }).catch((caught) => {
      if (active) {
        const message = caught instanceof Error ? caught.message : "Unable to load case details.";
        setDetailError(message);
        setError(message);
      }
    }).finally(() => {
      if (active) setDetailLoading(false);
    });
    return () => { active = false; };
  }, [activeId]);

  async function refreshWorkspace() {
    await loadWorkspace();
  }

  async function refreshCase() {
    if (!activeId) {
      await loadWorkspace();
      return;
    }
    const [caseResult, auditResult] = await Promise.all([
      apiRequest<{ data: CaseDetail }>("/api/v1/admin/cases/" + activeId),
      apiRequest<{ data: AuditEvent[] }>("/api/v1/admin/cases/" + activeId + "/audit"),
    ]);
    setDetail(caseResult.data);
    setAudit(auditResult.data);
    setDetailError("");
    await loadWorkspace();
  }

  async function refreshWorkspaceView() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await refreshCase();
      setNotice(bn ? "কেসের তথ্য হালনাগাদ হয়েছে।" : "Case information has been refreshed.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : (bn ? "তথ্য হালনাগাদ করা যায়নি।" : "Unable to refresh case information."));
    } finally {
      setBusy(false);
    }
  }

  async function retryActiveCase() {
    if (!activeId) return;
    setDetailLoading(true);
    setDetailError("");
    try {
      const [caseResult, auditResult] = await Promise.all([
        apiRequest<{ data: CaseDetail }>("/api/v1/admin/cases/" + activeId),
        apiRequest<{ data: AuditEvent[] }>("/api/v1/admin/cases/" + activeId + "/audit"),
      ]);
      setDetail(caseResult.data);
      setAudit(auditResult.data);
      setError("");
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Unable to load case details.";
      setDetailError(message);
      setError(message);
    } finally {
      setDetailLoading(false);
    }
  }


  async function createOrganization(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    setBusy(true); setError(""); setNotice("");
    try {
      await apiRequest("/api/v1/admin/organizations", {
        method: "POST",
        body: {
          name: values.name,
          type: values.type,
          registration_number: values.registration_number || undefined,
        },
        csrf: true,
      });
      form.reset();
      await refreshWorkspace();
      setNotice(bn ? "প্রতিষ্ঠান রেকর্ড তৈরি হয়েছে।" : "Organisation record created.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to create the organisation.");
    } finally {
      setBusy(false);
    }
  }

  async function createCase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    setBusy(true); setError(""); setNotice("");
    try {
      const [sourceType, sourceIdValue] = String(values.intake_source ?? "").split(":");
      const sourceId = Number(sourceIdValue);
      if (!sourceId || !["adr_request", "online_mediation_application"].includes(sourceType)) {
        throw new Error(bn ? "একটি যোগ্য Intake নির্বাচন করুন।" : "Select an eligible intake request.");
      }
      const payload = sourceType === "online_mediation_application"
        ? {
            online_mediation_application_id: sourceId,
            title: values.title,
            summary: values.summary || undefined,
          }
        : {
            adr_request_id: sourceId,
            title: values.title,
            summary: values.summary || undefined,
            counterparty_name: values.counterparty_name,
            counterparty_email: values.counterparty_email,
            counterparty_phone: values.counterparty_phone || undefined,
            counterparty_type: values.counterparty_type,
            applicant_organization_id: values.applicant_organization_id ? Number(values.applicant_organization_id) : undefined,
            counterparty_organization_id: values.counterparty_organization_id ? Number(values.counterparty_organization_id) : undefined,
          };
      const result = await apiRequest<{ data: CaseRow }>("/api/v1/admin/cases", {
        method: "POST",
        body: payload,
        csrf: true,
      });
      form.reset();
      setSelectedIntakeKey("");
      await refreshWorkspace();
      setDetail(null);
      setDetailLoading(true);
      setActiveId(result.data.id);
      window.location.hash = "case-register";
      setNotice(bn ? "খসড়া কেস তৈরি হয়েছে। এখনো নিবন্ধিত বা mediation শুরু হয়নি।" : "Draft case created. It is not registered and mediation has not commenced.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to create the case.");
    } finally {
      setBusy(false);
    }
  }

  async function savePartyContact(event: FormEvent<HTMLFormElement>, partyId: number) {
    event.preventDefault();
    if (!activeId) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    setBusy(true); setError(""); setNotice("");
    try {
      await apiRequest("/api/v1/admin/cases/" + activeId + "/parties/" + partyId + "/contact", {
        method: "PATCH",
        body: { email: values.email || null, phone: values.phone || null },
        csrf: true,
      });
      setNotice(bn ? "পক্ষের যোগাযোগের তথ্য সংরক্ষিত হয়েছে।" : "Party contact details saved.");
      await refreshCase();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update party contact details.");
    } finally {
      setBusy(false);
    }
  }

  async function sendInvitation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeId) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    setBusy(true); setError(""); setNotice("");
    try {
      const invitationPath = inviteRole === "mediator"
        ? "/api/v1/admin/cases/" + activeId + "/mediator-invitations"
        : "/api/v1/admin/cases/" + activeId + "/invitations";
      await apiRequest(invitationPath, {
        method: "POST",
        body: {
          membership_role: inviteRole,
          ...(inviteRole === "mediator"
            ? { name: values.name, email: values.email }
            : { case_party_id: Number(values.case_party_id) }),
        },
        csrf: true,
      });
      form.reset();
      setNotice(bn ? "নিরাপদ আমন্ত্রণ পাঠানো হয়েছে। গ্রহণ ও MFA সম্পন্ন না হওয়া পর্যন্ত প্রবেশাধিকার থাকবে না।" : "Secure invitation sent. Access remains blocked until the recipient accepts and completes MFA.");
      await refreshCase();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to send the invitation.");
    } finally {
      setBusy(false);
    }
  }


  async function resendInvitation(member: Member) {
    if (!activeId) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const endpoint = member.role === "mediator"
        ? "/api/v1/admin/cases/" + activeId + "/members/" + member.id + "/resend-mediator-invitation"
        : "/api/v1/admin/cases/" + activeId + "/members/" + member.id + "/resend-invitation";
      await apiRequest(endpoint, { method: "POST", body: {}, csrf: true });
      setNotice(bn ? "নতুন ৭২ ঘণ্টার আমন্ত্রণ পাঠানো হয়েছে।" : "A fresh 72-hour invitation has been sent.");
      await refreshCase();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to resend the invitation.");
    } finally {
      setBusy(false);
    }
  }

  async function revokeMember(memberId: number) {
    if (!activeId || !window.confirm(bn ? "এই কেসে সদস্যের প্রবেশাধিকার প্রত্যাহার করবেন?" : "Revoke this member's access to the case?")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const memberRole = detail?.members.find((member) => member.id === memberId)?.role;
      const revokePath = memberRole === "mediator"
        ? "/api/v1/admin/cases/" + activeId + "/mediators/" + memberId
        : "/api/v1/admin/cases/" + activeId + "/members/" + memberId;
      await apiRequest(revokePath, {
        method: "DELETE",
        body: {},
        csrf: true,
      });
      setNotice(bn ? "কেসের প্রবেশাধিকার প্রত্যাহার করা হয়েছে।" : "Case access has been revoked.");
      await refreshCase();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to revoke case access.");
    } finally {
      setBusy(false);
    }
  }

  async function recordInstitutionConsent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeId) return;
    const reference = new FormData(event.currentTarget).get("confirmation_reference");
    setBusy(true); setError(""); setNotice("");
    try {
      await apiRequest("/api/v1/admin/cases/" + activeId + "/institution-consent", {
        method: "POST", body: { confirmation_reference: reference }, csrf: true,
      });
      setNotice(bn ? "প্রতিষ্ঠানের লিখিত সম্মতি রেকর্ড হয়েছে।" : "Institutional consent record saved.");
      await refreshCase();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to record institutional consent.");
    } finally {
      setBusy(false);
    }
  }

  async function registerCase() {
    if (!activeId) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await apiRequest("/api/v1/admin/cases/" + activeId + "/register", { method: "POST", body: {}, csrf: true });
      setNotice(bn ? "কেস নিবন্ধিত হয়েছে। এটি mediation শুরু হওয়ার অর্থ নয়।" : "Case registered. This does not mean mediation has commenced.");
      await refreshCase();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Case registration is not ready.");
    } finally {
      setBusy(false);
    }
  }

  async function proposeMediator(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeId) return;
    const mediatorUserId = Number(new FormData(event.currentTarget).get("mediator_user_id"));
    setBusy(true); setError(""); setNotice("");
    try {
      await apiRequest("/api/v1/admin/cases/" + activeId + "/mediator-appointments", {
        method: "POST", body: { mediator_user_id: mediatorUserId }, csrf: true,
      });
      setNotice(bn ? "মধ্যস্থতাকারী নিয়োগের প্রস্তাব পাঠানো হয়েছে।" : "Mediator appointment proposal sent.");
      await refreshCase();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to propose the mediator.");
    } finally {
      setBusy(false);
    }
  }


  async function commenceMediation() {
    if (!activeId) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await apiRequest("/api/v1/admin/cases/" + activeId + "/commence", {
        method: "POST", body: {}, csrf: true,
      });
      setNotice(bn ? "মধ্যস্থতা আনুষ্ঠানিকভাবে শুরু হিসেবে রেকর্ড হয়েছে।" : "Mediation commencement has been recorded.");
      await refreshCase();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to commence mediation.");
    } finally {
      setBusy(false);
    }
  }

  async function createHearing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeId) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    setBusy(true); setError(""); setNotice("");
    try {
      await apiRequest("/api/v1/admin/cases/" + activeId + "/hearings", {
        method: "POST",
        body: {
          title: values.title,
          starts_at: values.starts_at,
          duration_minutes: Number(values.duration_minutes),
          channel: values.channel,
          venue_or_join_instructions: values.venue_or_join_instructions || undefined,
          internal_notes: values.internal_notes || undefined,
        },
        csrf: true,
      });
      form.reset();
      setNotice(bn ? "শুনানি নির্ধারণ করা হয়েছে।" : "Hearing scheduled.");
      await refreshCase();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to schedule the hearing.");
    } finally {
      setBusy(false);
    }
  }



  async function rescheduleHearing(event: FormEvent<HTMLFormElement>, hearingId: number) {
    event.preventDefault();
    if (!activeId) return;
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    setBusy(true); setError(""); setNotice("");
    try {
      await apiRequest("/api/v1/admin/cases/" + activeId + "/hearings/" + hearingId, {
        method: "PATCH",
        body: {
          title: values.title,
          starts_at: values.starts_at,
          duration_minutes: Number(values.duration_minutes),
          channel: values.channel,
          venue_or_join_instructions: values.venue_or_join_instructions || undefined,
          internal_notes: values.internal_notes || undefined,
        },
        csrf: true,
      });
      setEditingHearingId(null);
      setNotice(bn ? "শুনানির সময়সূচি পরিবর্তন করা হয়েছে।" : "Hearing has been rescheduled.");
      await refreshCase();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to reschedule the hearing.");
    } finally {
      setBusy(false);
    }
  }

  function toLocalDateTime(value: string) {
    const date = new Date(value);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
  }

  async function updateHearingStatus(hearingId: number, status: "completed" | "cancelled") {
    if (!activeId) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await apiRequest("/api/v1/admin/cases/" + activeId + "/hearings/" + hearingId + "/status", {
        method: "PATCH",
        body: { status },
        csrf: true,
      });
      setNotice(bn
        ? status === "completed" ? "শুনানি সম্পন্ন হিসেবে রেকর্ড হয়েছে।" : "শুনানি বাতিল করা হয়েছে।"
        : status === "completed" ? "Hearing marked completed." : "Hearing cancelled.");
      await refreshCase();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update the hearing.");
    } finally {
      setBusy(false);
    }
  }

  async function recordOutcome(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeId) return;
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    setBusy(true); setError(""); setNotice("");
    try {
      await apiRequest("/api/v1/admin/cases/" + activeId + "/outcome", {
        method: "POST",
        body: {
          outcome_type: values.outcome_type,
          outcome_summary: values.outcome_summary,
          agreement_reference: values.agreement_reference || undefined,
        },
        csrf: true,
      });
      setNotice(bn ? "কেসের ফলাফল রেকর্ড হয়েছে এবং কেস বন্ধ করা হয়েছে।" : "The case outcome has been recorded and the case is closed.");
      await refreshCase();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to record the case outcome.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadStaffDocument(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeId) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    setBusy(true); setError(""); setNotice("");
    try {
      await apiRequest("/api/v1/admin/cases/" + activeId + "/documents", {
        method: "POST", body: formData, csrf: true,
      });
      form.reset();
      setNotice(bn ? "নথি malware scan পাস করে private storage-এ সংরক্ষিত হয়েছে।" : "Document passed malware scanning and was stored privately.");
      await refreshCase();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to upload the document.");
    } finally {
      setBusy(false);
    }
  }

  const stateLabel = (value: string) => value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  const stateClass = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const activePartyRole = (party: Party) => {
    if (party.party_type === "bank") return "bank_representative";
    if (party.party_type === "finance_company") return "finance_company_representative";
    if (party.party_type === "borrower") return "borrower";
    return "authorised_representative";
  };
  const mediatorCandidates = (detail?.members ?? []).filter((member) =>
    member.role === "mediator"
    && member.accepted_at !== null
    && member.revoked_at === null
    && detail?.conflict_declarations.some((declaration) => declaration.mediator_user_id === member.user_id && declaration.declaration === "no_conflict"),
  );

  const requiredParties = detail?.parties.filter((party) => party.consent_required) ?? [];
  const allPartyConsentsGranted = requiredParties.length >= 2 && requiredParties.every((party) => party.latest_consent?.decision === "granted");
  const institutionEvidencePresent = detail?.documents.some((document) =>
    document.document_type === "institution_consent" && document.visibility === "staff_only" && document.scan_status === "clean",
  ) ?? false;
  const institutionalApprovalComplete = !detail?.requires_institutional_consent
    || Boolean(detail.institution_consent_at && detail.institution_consent_reference && institutionEvidencePresent);
  const caseReadyToRegister = Boolean(detail && !detail.registered_at && allPartyConsentsGranted && institutionalApprovalComplete);

  if (loading) return <div className="auth-card"><p>{bn ? "কেস ব্যবস্থাপনা লোড হচ্ছে…" : "Loading case management…"}</p></div>;

  return <div className="admin-cases" data-active-segment={activeSegment}>
    <div className="dashboard-top admin-cases-heading">
      <div><span className="section-index">LLCA / CASE OPERATIONS</span><h2>{bn ? "মধ্যস্থতা কেস ব্যবস্থাপনা" : "Case Management"}</h2><p>{bn ? "কেস, পক্ষসমূহ, সম্মতি এবং মধ্যস্থতার প্রতিটি ধাপ এক জায়গা থেকে পরিচালনা করুন।" : "Manage case records, parties, consent and every stage of mediation from one workspace."}</p></div>
      <button className="button button-outline" type="button" onClick={() => void refreshWorkspaceView()} disabled={busy}>{bn ? "তথ্য হালনাগাদ" : "Refresh data"} <span aria-hidden="true">↻</span></button>
    </div>

    <nav className="admin-case-tabs" role="tablist" aria-label={bn ? "কেস ব্যবস্থাপনা বিভাগ" : "Case management sections"} onKeyDown={(event) => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
      const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=tab]"));
      const currentIndex = buttons.indexOf(event.target as HTMLButtonElement);
      if (currentIndex < 0 || buttons.length === 0) return;
      event.preventDefault();
      const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : (currentIndex + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length;
      buttons[nextIndex]?.focus();
      buttons[nextIndex]?.click();
    }}>
      {CASE_MANAGEMENT_TABS.filter((tab) => tab.id === "case-register"
        ? permissions.includes("cases.view") || canManageCases || canFileCases
        : tab.id === "case-file"
          ? canFileCases
          : tab.id === "case-invitations"
            ? canManageCases || canManageMediators
            : permissions.includes(tab.permission)).map((tab) => <button
              key={tab.id}
              id={"case-tab-" + tab.id}
              type="button"
              role="tab"
              aria-controls={tab.id}
              aria-selected={activeSegment === tab.id}
              tabIndex={activeSegment === tab.id ? 0 : -1}
              className={activeSegment === tab.id ? "is-active" : ""}
              onClick={() => {
                if (window.location.hash === "#" + tab.id) {
                  document.getElementById(tab.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                } else {
                  window.location.hash = tab.id;
                }
              }}
            >{bn ? tab.bn : tab.en}</button>)}
    </nav>

    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="form-success" role="status">{notice}</p>}

    {canManageCases && <section id="case-organisations" className="admin-case-create admin-organisation-create" role="tabpanel" aria-labelledby="case-tab-case-organisations" tabIndex={0}>
      <div>
        <span className="section-index">01 / ORGANISATION REGISTER</span>
        <h3>{bn ? "প্রতিষ্ঠান রেজিস্টার" : "Organisation register"}</h3>
        <p>{bn ? "ব্যাংক, আর্থিক প্রতিষ্ঠান, ঋণগ্রহীতা প্রতিষ্ঠান বা প্রতিনিধিত্বকারী সংস্থা যুক্ত করুন।" : "Register banks, finance companies, borrower organisations and representatives before linking them to case parties."}</p>
        <small>{organizations.length} {bn ? "টি প্রতিষ্ঠান" : "organisations on this page"}</small>
        <form className="admin-case-search" onSubmit={(event) => { event.preventDefault(); setOrganisationPage(1); setOrganisationQuery(organisationSearch); void loadWorkspace({ organisationPage: 1, organisationQuery: organisationSearch }); }}>
          <input value={organisationSearch} onChange={(event) => setOrganisationSearch(event.target.value)} placeholder={bn ? "প্রতিষ্ঠানের নাম খুঁজুন" : "Search organisations"} />
          <button className="button button-outline button-small" type="submit">{bn ? "খুঁজুন" : "Search"}</button>
        </form>
        <div className="admin-case-pagination">
          <button type="button" className="text-link" disabled={busy || organisationPage <= 1} onClick={() => { const page = organisationPage - 1; setOrganisationPage(page); void loadWorkspace({ organisationPage: page }); }}>{bn ? "আগের" : "Previous"}</button>
          <span>{organisationPage} / {organisationLastPage}</span>
          <button type="button" className="text-link" disabled={busy || organisationPage >= organisationLastPage} onClick={() => { const page = organisationPage + 1; setOrganisationPage(page); void loadWorkspace({ organisationPage: page }); }}>{bn ? "পরের" : "Next"}</button>
        </div>
      </div>
      <form className="request-form" onSubmit={createOrganization}>
        <label>{bn ? "প্রতিষ্ঠানের নাম" : "Organisation name"}<input name="name" required minLength={2} maxLength={190} /></label>
        <div className="form-grid">
          <label>{bn ? "প্রতিষ্ঠানের ধরন" : "Organisation type"}
            <select name="type" defaultValue="bank">
              <option value="bank">Bank</option>
              <option value="finance_company">Finance company</option>
              <option value="borrower">Borrower organisation</option>
              <option value="representative">Representative</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label>{bn ? "RJSC / Registration no. (ঐচ্ছিক)" : "RJSC / registration no. (optional)"}<input name="registration_number" maxLength={100} /></label>
        </div>
        <button className="button button-outline" type="submit" disabled={busy}>{bn ? "প্রতিষ্ঠান সংরক্ষণ" : "Save organisation"} ↗</button>
      </form>
    </section>}

    {canFileCases && <section id="case-file" className="admin-case-create" role="tabpanel" aria-labelledby="case-tab-case-file" tabIndex={0}>
      <div>
        <span className="section-index">02 / CREATE FROM SCREENED INTAKE</span>
        <h3>{bn ? "নতুন কেস তৈরি" : "Create a case from intake"}</h3>
        <p>{bn ? "কেবল Awaiting mutual consent status-এর ADR request এখানে আসবে।" : "Only ADR requests at the awaiting-mutual-consent stage are eligible."}</p>
      </div>
      <form className="request-form" onSubmit={createCase}>
        <div className="admin-case-search">
          <input value={intakeSearch} onChange={(event) => setIntakeSearch(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); setIntakePage(1); setIntakeQuery(intakeSearch); setSelectedIntakeKey(""); void loadWorkspace({ intakePage: 1, intakeQuery: intakeSearch }); } }} placeholder={bn ? "Reference / নাম দিয়ে আবেদন খুঁজুন" : "Search by reference or applicant"} />
          <button className="button button-outline button-small" type="button" onClick={() => { setIntakePage(1); setIntakeQuery(intakeSearch); setSelectedIntakeKey(""); void loadWorkspace({ intakePage: 1, intakeQuery: intakeSearch }); }}>{bn ? "আবেদন খুঁজুন" : "Search intake"}</button>
        </div>
        <label>{bn ? "Eligible Intake / আবেদন নির্বাচন" : "Eligible intake / application"}
          <select name="intake_source" required value={selectedIntakeKey} onChange={(event) => setSelectedIntakeKey(event.target.value)}>
            <option value="" disabled>{bn ? "একটি যাচাইকৃত আবেদন নির্বাচন করুন" : "Select a screened intake request"}</option>
            {intake.map((item) => <option key={item.source_type + ":" + item.id} value={item.source_type + ":" + item.id}>
              {item.reference} · {item.applicant_name} · {item.source_type === "online_mediation_application" ? (bn ? "অনলাইন আবেদন · " + item.party_count + " পক্ষ" : "Online application · " + item.party_count + " parties") : (bn ? "ADR Request" : "ADR request")}
            </option>)}
          </select>
        </label>
        {selectedIntake?.source_type === "online_mediation_application" && <p className="form-success">
          {bn
            ? "এই আবেদনের " + selectedIntake.party_count + " জন পক্ষ, উপলব্ধ যোগাযোগের তথ্য ও মূল আবেদন Reference স্বয়ংক্রিয়ভাবে Case-এ যুক্ত হবে।"
            : "All " + selectedIntake.party_count + " parties, available contact details and the original application reference will be carried into the Case."}
        </p>}
        <label>{bn ? "কেসের শিরোনাম" : "Case title"}<input name="title" required minLength={5} maxLength={190} /></label>
        <label>{bn ? "সারসংক্ষেপ (ঐচ্ছিক)" : "Case summary (optional)"}<textarea name="summary" rows={3} maxLength={5000} /></label>
        {selectedIntake?.source_type !== "online_mediation_application" && <div className="form-grid">
          <label>{bn ? "আবেদনকারী প্রতিষ্ঠান (ঐচ্ছিক)" : "Applicant organisation (optional)"}
            <select name="applicant_organization_id" defaultValue="">
              <option value="">{bn ? "নির্বাচন করুন" : "Select an organisation"}</option>
              {organizations.map((org) => <option key={org.id} value={org.id}>{org.name} · {org.type.replaceAll("_", " ")}</option>)}
            </select>
          </label>
          <label>{bn ? "অপর পক্ষের প্রতিষ্ঠান (ঐচ্ছিক)" : "Counterparty organisation (optional)"}
            <select name="counterparty_organization_id" defaultValue="">
              <option value="">{bn ? "নির্বাচন করুন" : "Select an organisation"}</option>
              {organizations.map((org) => <option key={org.id} value={org.id}>{org.name} · {org.type.replaceAll("_", " ")}</option>)}
            </select>
          </label>
          <label>{bn ? "অপর পক্ষের নাম" : "Counterparty name"}<input name="counterparty_name" required maxLength={190} /></label>
          <label>{bn ? "অপর পক্ষের ইমেইল" : "Counterparty email"}<input name="counterparty_email" type="email" required maxLength={190} /></label>
          <label>{bn ? "অপর পক্ষের ধরন" : "Counterparty type"}
            <select name="counterparty_type" defaultValue="borrower">
              <option value="bank">Bank</option>
              <option value="finance_company">Finance company</option>
              <option value="borrower">Borrower</option>
              <option value="authorised_representative">Authorised representative</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label>{bn ? "ফোন (ঐচ্ছিক)" : "Phone (optional)"}<input name="counterparty_phone" maxLength={40} /></label>
        </div>}
        <button className="button" type="submit" disabled={busy || !selectedIntakeKey}>{busy ? (bn ? "তৈরি হচ্ছে…" : "Creating…") : (bn ? "খসড়া কেস তৈরি করুন" : "Create draft case")} ↗</button>
        {intake.length === 0 && <small>{bn ? "যোগ্য আবেদন নেই। আগে Intake Queue-তে Screening সম্পন্ন করে Awaiting Mutual Consent করুন।" : "No eligible intake is available. Complete screening and move an intake request to awaiting mutual consent first."}</small>}
        <div className="admin-case-pagination">
          <button type="button" className="text-link" disabled={intakePage <= 1} onClick={() => { const page = intakePage - 1; setIntakePage(page); void loadWorkspace({ intakePage: page }); }}>{bn ? "আগের আবেদন" : "Previous"}</button>
          <span>{intakePage} / {intakeLastPage}</span>
          <button type="button" className="text-link" disabled={intakePage >= intakeLastPage} onClick={() => { const page = intakePage + 1; setIntakePage(page); void loadWorkspace({ intakePage: page }); }}>{bn ? "পরের আবেদন" : "Next"}</button>
        </div>
      </form>
    </section>}

    <div id="case-register" className="admin-case-layout" role="tabpanel" aria-labelledby="case-tab-case-register" tabIndex={0}>
      <aside className="admin-case-list">
        <div className="admin-case-list-heading"><div><span className="admin-case-eyebrow">{bn ? "কেস ডিরেক্টরি" : "CASE DIRECTORY"}</span><h3>{bn ? "কেস রেজিস্টার" : "Case register"}</h3></div><strong className="admin-case-total">{caseTotal}</strong></div>
        <p className="admin-case-list-caption">{bn ? "বিস্তারিত দেখতে একটি কেস নির্বাচন করুন।" : "Select a record to view its details and manage the case workflow."}</p>
        <form className="admin-case-search" onSubmit={(event) => { event.preventDefault(); setCasePage(1); setCaseQuery(caseSearch); void loadWorkspace({ casePage: 1, caseQuery: caseSearch }); }}>
          <input value={caseSearch} onChange={(event) => setCaseSearch(event.target.value)} placeholder={bn ? "রেফারেন্স বা শিরোনাম খুঁজুন" : "Search by reference or title"} aria-label={bn ? "কেস খুঁজুন" : "Search cases"} />
          <button className="button button-outline button-small" type="submit">{bn ? "খুঁজুন" : "Search"}</button>
        </form>
        <div className="admin-case-filter-row">
          <label htmlFor="case-status-filter">{bn ? "কেসের অবস্থা" : "Case status"}</label>
          <select id="case-status-filter" value={caseStatus} onChange={(event) => {
            const status = event.target.value;
            setCaseStatus(status);
            setCasePage(1);
            void loadWorkspace({ casePage: 1, caseStatus: status });
          }}>
            <option value="">{bn ? "সব অবস্থা" : "All statuses"}</option>
            <option value="consent_pending">{bn ? "সম্মতির অপেক্ষায়" : "Consent pending"}</option>
            <option value="registered">{bn ? "নিবন্ধিত" : "Registered"}</option>
            <option value="mediator_selection">{bn ? "মধ্যস্থতাকারী নির্বাচন" : "Mediator selection"}</option>
            <option value="mediator_appointed">{bn ? "মধ্যস্থতাকারী নিয়োগ" : "Mediator appointed"}</option>
            <option value="scheduled">{bn ? "নির্ধারিত" : "Scheduled"}</option>
            <option value="under_mediation">{bn ? "মধ্যস্থতা চলমান" : "Under mediation"}</option>
            <option value="settled">{bn ? "সমঝোতা সম্পন্ন" : "Settled"}</option>
            <option value="closed">{bn ? "বন্ধ" : "Closed"}</option>
            <option value="withdrawn">{bn ? "প্রত্যাহার" : "Withdrawn"}</option>
          </select>
          {(caseSearch || caseStatus) && <button type="button" className="admin-case-clear-filter" onClick={() => {
            setCaseSearch("");
            setCaseQuery("");
            setCaseStatus("");
            setCasePage(1);
            void loadWorkspace({ casePage: 1, caseQuery: "", caseStatus: "" });
          }}>{bn ? "ফিল্টার মুছুন" : "Clear filters"}</button>}
        </div>
        <div className="admin-case-choice-list">
          {cases.map((item) => <button key={item.id} type="button" aria-pressed={activeId === item.id} className={activeId === item.id ? "admin-case-choice active" : "admin-case-choice"} onClick={() => { setDetail(null); setDetailLoading(true); setActiveId(item.id); }}>
            <span className="admin-case-choice-top"><strong>{item.reference}</strong><small className={"admin-case-state status-" + stateClass(item.status)}>{stateLabel(item.status)}</small></span>
            <span className="admin-case-choice-title">{item.title}</span>
            <span className="admin-case-choice-foot">{activeId === item.id ? (bn ? "নির্বাচিত কেস" : "Selected case") : (bn ? "বিস্তারিত দেখুন" : "View details")} <span aria-hidden="true">›</span></span>
          </button>)}
        </div>
        {cases.length === 0 && <div className="admin-case-empty">{bn ? "এখনো কোনো কেস তৈরি হয়নি।" : "No formal cases found. Create a draft from an eligible intake request."}</div>}
        <div className="admin-case-pagination">
          <button type="button" className="text-link" disabled={casePage <= 1} onClick={() => { const page = casePage - 1; setCasePage(page); void loadWorkspace({ casePage: page }); }}>{bn ? "আগের" : "Previous"}</button>
          <span>{casePage} / {caseLastPage}</span>
          <button type="button" className="text-link" disabled={casePage >= caseLastPage} onClick={() => { const page = casePage + 1; setCasePage(page); void loadWorkspace({ casePage: page }); }}>{bn ? "পরের" : "Next"}</button>
        </div>
      </aside>

      <section className="admin-case-detail">
        {!activeId ? <div className="admin-case-empty-state"><span aria-hidden="true">◇</span><strong>{bn ? "কোনো কেস নির্বাচন করা হয়নি" : "No case selected"}</strong><p>{cases.length > 0 ? (bn ? "বিস্তারিত দেখতে বাম পাশের তালিকা থেকে একটি কেস নির্বাচন করুন।" : "Choose a case from the register to view its details and manage the workflow.") : (bn ? "এখনো কোনো কেস তৈরি হয়নি। যোগ্য Intake থেকে নতুন কেস তৈরি করতে পারেন।" : "There are no cases in this view yet. Create a draft from an eligible intake request.")}</p>{canFileCases && <button className="button button-outline" type="button" onClick={() => { window.location.hash = "case-file"; }}>{bn ? "নতুন কেস তৈরি" : "Create a case from intake"} ↗</button>}</div> : detailLoading ? <div className="admin-case-loading" role="status"><span className="admin-case-spinner" aria-hidden="true" />{bn ? "কেস বিস্তারিত লোড হচ্ছে…" : "Loading case details…"}</div> : !detail ? <div className="admin-case-load-error" role="alert"><strong>{bn ? "কেসের তথ্য লোড করা যায়নি" : "Case details are unavailable"}</strong><p>{detailError || (bn ? "সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।" : "Check the connection and try again.")}</p><button className="button button-outline" type="button" onClick={() => void retryActiveCase()}>{bn ? "আবার চেষ্টা করুন" : "Try again"}</button></div> : <>
          <div className="admin-case-detail-head">
            <div className="admin-case-detail-title-block">
              <div className="admin-case-reference-row"><span className="admin-case-eyebrow">{bn ? "কেস রেফারেন্স" : "CASE REFERENCE"}</span><strong>{detail.reference}</strong><span className={"admin-case-state status-" + stateClass(detail.status)}>{stateLabel(detail.status)}</span></div>
              <h3>{detail.title}</h3>
              <div className="admin-case-detail-meta">
                {detail.source_intake_reference && <span><small>{bn ? "মূল আবেদন" : "SOURCE INTAKE"}</small><strong>{detail.source_intake_reference}</strong><em>{detail.source_intake_type === "online_mediation_application" ? (bn ? "অনলাইন আবেদন" : "Online application") : "ADR request"}</em></span>}
                <span><small>{bn ? "নিবন্ধনের তারিখ" : "REGISTRATION"}</small><strong>{detail.registered_at ? new Date(detail.registered_at).toLocaleDateString() : (bn ? "এখনো নিবন্ধিত নয়" : "Not registered")}</strong></span>
              </div>
            </div>
          </div>
          <section id="case-overview" className="admin-case-panel" aria-labelledby="case-tab-case-register">
            <h4>{bn ? "কেসের সারসংক্ষেপ" : "Case overview"}</h4>
            <p>{detail.summary || (bn ? "কেসের সারসংক্ষেপ দেওয়া হয়নি।" : "No case summary has been provided.")}</p>
            <div className="admin-case-metrics">
              <article><span>{bn ? "পক্ষসমূহ" : "Parties"}</span><strong>{detail.parties.length}</strong><small>{bn ? "কেসে যুক্ত" : "Linked to this case"}</small></article>
              <article><span>{bn ? "সম্মতি" : "Consents"}</span><strong>{requiredParties.filter((party) => party.latest_consent?.decision === "granted").length}<small> / {requiredParties.length}</small></strong><small>{allPartyConsentsGranted ? (bn ? "সব প্রয়োজনীয় সম্মতি পাওয়া গেছে" : "All required consents received") : (bn ? "সম্মতি সম্পন্ন হয়নি" : "Awaiting required consent")}</small></article>
              <article><span>{bn ? "আমন্ত্রণ" : "Portal access"}</span><strong>{detail.members.length}</strong><small>{detail.members.filter((member) => member.accepted_at !== null && member.revoked_at === null).length} {bn ? "সক্রিয়" : "accepted"}</small></article>
              <article><span>{bn ? "শুনানি" : "Hearings"}</span><strong>{detail.hearings.length}</strong><small>{detail.hearings.filter((hearing) => hearing.status === "scheduled").length} {bn ? "নির্ধারিত" : "scheduled"}</small></article>
              <article><span>{bn ? "নথি" : "Documents"}</span><strong>{detail.documents.length}</strong><small>{bn ? "কেস ফাইলে সংরক্ষিত" : "Stored in case file"}</small></article>
            </div>
          </section>
          <section id="case-parties" className="admin-case-panel" role="tabpanel" aria-labelledby="case-tab-case-parties" tabIndex={0}>
            <h4>{bn ? "পক্ষসমূহ ও সম্মতি" : "Parties and consent"}</h4>
            {detail.parties.map((party) => <div className="admin-case-party admin-case-party-card" key={party.id}>
              <div><strong>{party.name}</strong><span>{party.organization ?? party.party_type} · {party.email ?? (bn ? "ইমেইল দেওয়া হয়নি" : "Email not supplied")} {party.phone ? " · " + party.phone : ""} {party.is_institution ? " · " + (bn ? "প্রাতিষ্ঠানিক পক্ষ" : "Institutional party") : ""}</span>
                {party.email && detail.parties.some((other) => other.id !== party.id && other.email?.toLowerCase() === party.email?.toLowerCase()) && <small className="form-error">{bn ? "এই ইমেইল অন্য পক্ষের সঙ্গেও ব্যবহার হয়েছে। আলাদা ইমেইল দিন।" : "Duplicate email: assign a separate email to each party before inviting them."}</small>}
                {party.latest_consent && <details className="admin-consent-evidence">
                  <summary>{bn ? "সংরক্ষিত সম্মতির শর্ত দেখুন" : "View recorded consent terms"}</summary>
                  <p>{party.latest_consent.terms_snapshot}</p>
                  <small>{party.latest_consent.terms_version} · SHA-256 {party.latest_consent.terms_sha256}</small>
                </details>}
                {canManageCases && !party.contact_locked && <form className="admin-case-party-contact" onSubmit={(event) => void savePartyContact(event, party.id)}>
                  <label>{bn ? "ইমেইল" : "Email"}<input name="email" type="email" maxLength={190} defaultValue={party.email ?? ""} placeholder={bn ? "পার্টির ইমেইল" : "Party email address"} /></label>
                  <label>{bn ? "ফোন" : "Phone"}<input name="phone" maxLength={40} defaultValue={party.phone ?? ""} placeholder={bn ? "ফোন নম্বর" : "Phone number"} /></label>
                  <button className="button button-outline button-small" type="submit" disabled={busy}>{bn ? "যোগাযোগ সংরক্ষণ" : "Save contact"}</button>
                </form>}
              </div>
              <span className={party.latest_consent?.decision === "granted" ? "consent-state granted" : "consent-state"}>{party.latest_consent ? stateLabel(party.latest_consent.decision) : (bn ? "সম্মতি নেই" : "No consent")}</span>
            </div>)}
          </section>

          <section id="case-registration" className="admin-case-panel" role="tabpanel" aria-labelledby="case-tab-case-registration" tabIndex={0}>
            <h4>{bn ? "নিবন্ধনের প্রস্তুতি" : "Registration readiness"}</h4>
            <div className="admin-case-inline-form">
              {detail.requires_institutional_consent ? <form onSubmit={recordInstitutionConsent}>
                <label>{bn ? "প্রতিষ্ঠানের লিখিত সম্মতি reference" : "Institution written-consent reference"}
                  <input name="confirmation_reference" required minLength={3} maxLength={120} disabled={!canManageCases || Boolean(detail.registered_at)} defaultValue={detail.institution_consent_reference ?? ""} />
                </label>
                <button className="button button-outline" type="submit" disabled={!canManageCases || busy || Boolean(detail.registered_at)}>{bn ? "প্রতিষ্ঠানের সম্মতি রেকর্ড" : "Record institutional consent"}</button>
              </form> : <p className="admin-case-muted">{bn ? "এই কেসে কোনো প্রাতিষ্ঠানিক পক্ষ নেই; Institutional Consent প্রয়োজন নেই।" : "No institutional party is involved. Institutional consent is not required for this case."}</p>}
              <div>
                <small>{bn ? "পক্ষসমূহের সম্মতি" : "Party consent"}: {allPartyConsentsGranted ? (bn ? "সবাই সম্মতি দিয়েছেন" : "All required parties consented") : (bn ? "অসম্পূর্ণ" : "Incomplete")}</small>
                <small>{bn ? "প্রাতিষ্ঠানিক অনুমোদন" : "Institutional approval"}: {!detail.requires_institutional_consent ? (bn ? "প্রয়োজন নেই" : "Not required") : institutionalApprovalComplete ? (bn ? "সম্পন্ন" : "Complete") : (bn ? "অপেক্ষমাণ" : "Pending")}</small>
                {!canManageCases && <small>{bn ? "নিবন্ধনের সিদ্ধান্ত Case Manager বা Admin নেবেন।" : "A Case Manager or Admin must complete case registration."}</small>}
                <button className="button" type="button" onClick={() => void registerCase()} disabled={!canManageCases || busy || Boolean(detail.registered_at) || !caseReadyToRegister}>{bn ? "কেস নিবন্ধন" : "Register case"} ↗</button>
              </div>
            </div>
            {!caseReadyToRegister && !detail.registered_at && <small className="form-error">{bn ? "নিবন্ধনের আগে কমপক্ষে দুই পক্ষের সম্মতি এবং প্রযোজ্য প্রাতিষ্ঠানিক অনুমোদন ও স্ক্যান করা নথি সম্পন্ন করুন।" : "Before registration, obtain consent from at least two required parties and complete any applicable institutional approval and scanned evidence."}</small>}
          </section>

          <section id="case-invitations" className="admin-case-panel" role="tabpanel" aria-labelledby="case-tab-case-invitations" tabIndex={0}>
            <h4>{bn ? "নিরাপদ Portal আমন্ত্রণ" : "Secure portal invitations"}</h4>
            {canManageCases || canManageMediators ? <form className="request-form admin-case-form" onSubmit={sendInvitation}>
              <label>{bn ? "সদস্যের ভূমিকা" : "Membership role"}
                <select name="membership_role" value={inviteRole} onChange={(event) => setInviteRole(event.target.value)}>
                  {canManageCases && <>
                    <option value="bank_representative">Bank representative</option>
                    <option value="finance_company_representative">Finance company representative</option>
                    <option value="borrower">Borrower</option>
                    <option value="authorised_representative">Authorised representative</option>
                  </>}
                  {canManageMediators && <option value="mediator" disabled={!detail.registered_at || detail.appointments.some((appointment) => ["proposed", "accepted"].includes(appointment.status))}>Mediator</option>}
                </select>
              </label>
              {inviteRole === "mediator" ? <>
                <label>{bn ? "মধ্যস্থতাকারীর নাম" : "Mediator name"}<input name="name" required maxLength={160} /></label>
                <label>{bn ? "মধ্যস্থতাকারীর ইমেইল" : "Mediator email"}<input name="email" type="email" required maxLength={190} /></label>
              </> : <label>{bn ? "কেসের পক্ষ নির্বাচন" : "Select the case party"}
                <select name="case_party_id" required defaultValue="">
                  <option value="" disabled>{bn ? "একটি পক্ষ নির্বাচন করুন" : "Choose a party"}</option>
                  {detail.parties.filter((party) => activePartyRole(party) === inviteRole).map((party) => <option key={party.id} value={party.id} disabled={!party.email}>{party.name} · {party.email ?? (bn ? "ইমেইল প্রয়োজন" : "Email required")}</option>)}
                </select>
              </label>}
              {inviteRole !== "mediator" && !detail.parties.some((party) => activePartyRole(party) === inviteRole && Boolean(party.email)) && <small>{bn ? "এই ভূমিকার কোনো পক্ষের ইমেইল নেই। আগে পক্ষের যোগাযোগের তথ্য সংরক্ষণ করুন।" : "No party with an email address is available for this role. Save a party email before sending an invitation."}</small>}
              <button className="button button-outline" type="submit" disabled={busy || (inviteRole === "mediator" ? !canManageMediators : !canManageCases) || (inviteRole !== "mediator" && !detail.parties.some((party) => activePartyRole(party) === inviteRole && Boolean(party.email)))}>{bn ? "আমন্ত্রণ পাঠান" : "Send single-use invitation"} ↗</button>
            </form> : <p className="admin-case-muted">{bn ? "আপনার বর্তমান Role-এ Invitation পরিচালনার অনুমতি নেই।" : "Your current role does not have permission to manage invitations."}</p>}
            <div className="admin-case-member-list">
              {detail.members.map((member) => <div key={member.id}>
                <span><strong>{member.name}</strong><small>{member.email} · {stateLabel(member.role)}</small></span>
                <span className="admin-case-member-actions">
                  {member.revoked_at ? (bn ? "প্রত্যাহার" : "Revoked") : member.accepted_at ? (bn ? "গ্রহণ করেছেন" : "Accepted") : member.invitation_status === "expired" ? (bn ? "মেয়াদ শেষ" : "Expired") : (bn ? "অপেক্ষমাণ" : "Pending")}
                  {!member.accepted_at && !member.revoked_at && (member.invitation_status === "pending" || member.invitation_status === "expired" || member.invitation_status === "revoked") && (member.role === "mediator" ? canManageMediators : canManageCases) && <button className="text-link" type="button" disabled={busy} onClick={() => void resendInvitation(member)}>{bn ? "আমন্ত্রণ আবার পাঠান" : "Resend invitation"}</button>}
                  {member.invitation_expires_at && !member.accepted_at && !member.revoked_at && <small>{bn ? "মেয়াদ" : "Expires"}: {new Date(member.invitation_expires_at).toLocaleString()}</small>}
                  {!member.revoked_at && (member.role === "mediator" ? canManageMediators : canManageCases) && <button className="text-link" type="button" disabled={busy} onClick={() => void revokeMember(member.id)}>{bn ? "প্রবেশাধিকার প্রত্যাহার" : "Revoke access"}</button>}
                </span>
              </div>)}
            </div>
          </section>

          <section id="case-mediators" className="admin-case-panel" role="tabpanel" aria-labelledby="case-tab-case-mediators" tabIndex={0}>
            <h4>{bn ? "মধ্যস্থতাকারী নির্বাচন" : "Mediator appointment"}</h4>
            {detail.conflict_declarations.map((declaration) => <div key={declaration.mediator_user_id} className="admin-case-conflict">
              <strong>{declaration.mediator_name}: {stateLabel(declaration.declaration)}</strong>
              {declaration.statement && <p>{declaration.statement}</p>}
              <small>{new Date(declaration.declared_at).toLocaleString()}</small>
            </div>)}
            {canManageMediators && <form className="admin-case-inline-form" onSubmit={proposeMediator}>
              <label>{bn ? "No-conflict ঘোষণা দেওয়া মধ্যস্থতাকারী" : "Mediator with a recorded no-conflict declaration"}
                <select name="mediator_user_id" required defaultValue="">
                  <option value="" disabled>{bn ? "মধ্যস্থতাকারী নির্বাচন করুন" : "Select mediator"}</option>
                  {mediatorCandidates.map((member) => <option key={member.user_id} value={member.user_id}>{member.name} · {member.email}</option>)}
                </select>
              </label>
              <button className="button button-outline" type="submit" disabled={busy || mediatorCandidates.length === 0}>{bn ? "নিয়োগ প্রস্তাব পাঠান" : "Propose appointment"} ↗</button>
            </form>}
            {detail.appointments.map((appointment) => <p key={appointment.id} className="admin-case-appointment"><strong>{appointment.mediator_name}</strong><span className={"admin-case-state status-" + stateClass(appointment.status)}>{stateLabel(appointment.status)}</span></p>)}
          </section>

          <section id="case-commencement" className="admin-case-panel" role="tabpanel" aria-labelledby="case-tab-case-commencement" tabIndex={0}>
            <h4>{bn ? "মধ্যস্থতা শুরু" : "Commence mediation"}</h4>
            {detail.mediation_started_at ? <div className="admin-case-outcome">
              <strong>{bn ? "মধ্যস্থতা শুরু হয়েছে" : "Mediation commenced"}</strong>
              <small>{new Date(detail.mediation_started_at).toLocaleString()}</small>
            </div> : <div className="admin-case-inline-form">
              <div><small>{bn ? "কেস নিবন্ধিত এবং মধ্যস্থতাকারী নিয়োগ গ্রহণ করেছেন—এ দুটো নিশ্চিত না হলে শুরু করা যাবে না।" : "The case must be registered and the appointed mediator must have accepted before commencement."}</small>
                {canManageCases && <button className="button" type="button" onClick={() => void commenceMediation()} disabled={busy || !detail.registered_at || !detail.appointments.some((appointment) => appointment.status === "accepted") || !["mediator_appointed", "scheduled"].includes(detail.status)}>{bn ? "মধ্যস্থতা শুরু হিসেবে রেকর্ড" : "Record commencement"} ↗</button>}
              </div>
            </div>}
          </section>

          <section id="case-hearings" className="admin-case-panel" role="tabpanel" aria-labelledby="case-tab-case-hearings" tabIndex={0}>
            <h4>{bn ? "শুনানি ও সেশন" : "Hearings and sessions"}</h4>
            {detail.hearings.map((hearing) => <div className="admin-case-party admin-case-hearing-card" key={hearing.id}>
              <div><strong>{hearing.title}</strong><span>{new Date(hearing.starts_at).toLocaleString()} · {hearing.duration_minutes} min · {stateLabel(hearing.status)}</span><small>{hearing.venue_or_join_instructions}</small>
                {hearing.status === "scheduled" && canManageHearings && <div className="admin-hearing-actions">
                  <button className="text-link" type="button" disabled={busy} onClick={() => setEditingHearingId(editingHearingId === hearing.id ? null : hearing.id)}>{bn ? "সময় পরিবর্তন" : "Reschedule"}</button>
                  <button className="text-link" type="button" disabled={busy} onClick={() => void updateHearingStatus(hearing.id, "completed")}>{bn ? "সম্পন্ন" : "Mark completed"}</button>
                  <button className="text-link" type="button" disabled={busy} onClick={() => void updateHearingStatus(hearing.id, "cancelled")}>{bn ? "বাতিল" : "Cancel hearing"}</button>
                </div>}
                {editingHearingId === hearing.id && <form className="request-form admin-case-form" onSubmit={(event) => void rescheduleHearing(event, hearing.id)}>
                  <label>{bn ? "শিরোনাম" : "Title"}<input name="title" required maxLength={190} defaultValue={hearing.title} /></label>
                  <div className="form-grid">
                    <label>{bn ? "নতুন তারিখ ও সময়" : "New date and time"}<input name="starts_at" type="datetime-local" required defaultValue={toLocalDateTime(hearing.starts_at)} /></label>
                    <label>{bn ? "সময় (মিনিট)" : "Duration (minutes)"}<input name="duration_minutes" type="number" min={15} max={480} required defaultValue={hearing.duration_minutes} /></label>
                    <label>{bn ? "মাধ্যম" : "Channel"}<select name="channel" defaultValue={hearing.channel}><option value="in_person">In person</option><option value="video">Video</option><option value="hybrid">Hybrid</option></select></label>
                  </div>
                  <label>{bn ? "স্থান বা Meeting instructions" : "Venue or join instructions"}<textarea name="venue_or_join_instructions" rows={2} maxLength={3000} defaultValue={hearing.venue_or_join_instructions ?? ""} /></label>
                  <label>{bn ? "অভ্যন্তরীণ নোট" : "Internal notes"}<textarea name="internal_notes" rows={2} maxLength={5000} defaultValue={hearing.internal_notes ?? ""} /></label>
                  <button className="button button-outline" type="submit" disabled={busy}>{bn ? "সময় পরিবর্তন সংরক্ষণ" : "Save new schedule"}</button>
                </form>}
              </div>
            </div>)}
            {canManageHearings && <form className="request-form admin-case-form" onSubmit={createHearing}>
              <label>{bn ? "শুনানির শিরোনাম" : "Hearing title"}<input name="title" required maxLength={190} /></label>
              <div className="form-grid">
                <label>{bn ? "শুরুর তারিখ ও সময়" : "Start date and time"}<input name="starts_at" type="datetime-local" required /></label>
                <label>{bn ? "সময় (মিনিট)" : "Duration (minutes)"}<input name="duration_minutes" type="number" min={15} max={480} defaultValue={60} required /></label>
                <label>{bn ? "মাধ্যম" : "Channel"}<select name="channel" defaultValue="in_person"><option value="in_person">In person</option><option value="video">Video</option><option value="hybrid">Hybrid</option></select></label>
              </div>
              <label>{bn ? "পক্ষসমূহের জন্য স্থান বা meeting instructions" : "Venue or join instructions"}<textarea name="venue_or_join_instructions" rows={2} maxLength={3000} /></label>
              <label>{bn ? "শুধু অভ্যন্তরীণ নোট" : "Internal-only notes"}<textarea name="internal_notes" rows={2} maxLength={5000} /></label>
              <button className="button button-outline" type="submit" disabled={busy || !detail.appointments.some((appointment) => appointment.status === "accepted")}>{bn ? "শুনানি নির্ধারণ" : "Schedule hearing"} ↗</button>
            </form>}
          </section>

          <section id="case-closure" className="admin-case-panel" role="tabpanel" aria-labelledby="case-tab-case-closure" tabIndex={0}>
            <h4>{bn ? "কেসের ফলাফল ও সমাপ্তি" : "Case outcome and closure"}</h4>
            {detail.outcome ? <div className="admin-case-outcome">
              <strong>{stateLabel(detail.outcome.outcome_type)}</strong>
              <p>{detail.outcome.outcome_summary}</p>
              {detail.outcome.agreement_reference && <small>{bn ? "সমঝোতা চুক্তির reference" : "Settlement agreement reference"}: {detail.outcome.agreement_reference}</small>}
              <small>{bn ? "বন্ধের তারিখ" : "Closed"}: {new Date(detail.outcome.closed_at).toLocaleString()}</small>
            </div> : canManageCases ? <form className="request-form admin-case-form" onSubmit={recordOutcome}>
              <label>{bn ? "ফলাফলের ধরন" : "Outcome type"}
                <select name="outcome_type" defaultValue="settled">
                  <option value="settled">Settled</option>
                  <option value="partially_settled">Partially settled</option>
                  <option value="not_settled">Not settled</option>
                  <option value="withdrawn">Withdrawn</option>
                  <option value="other">Other closure</option>
                </select>
              </label>
              <label>{bn ? "ফলাফলের সারসংক্ষেপ" : "Outcome summary"}
                <textarea name="outcome_summary" required minLength={30} maxLength={5000} rows={3} />
              </label>
              <label>{bn ? "সমঝোতা চুক্তির reference (যদি প্রযোজ্য)" : "Settlement agreement reference (when applicable)"}
                <input name="agreement_reference" maxLength={120} />
              </label>
              <small>{bn ? "Settled / Partially settled বেছে নিলে আগে clean-scanned Settlement Agreement document আপলোড করতে হবে।" : "Settled / Partially settled outcomes require a clean-scanned Settlement Agreement document to be uploaded first."}</small>
              <button className="button button-outline" type="submit" disabled={busy || !detail.registered_at || ["settled","closed","withdrawn"].includes(detail.status)}>{bn ? "ফলাফল রেকর্ড ও কেস বন্ধ" : "Record outcome and close case"} ↗</button>
            </form> : <p className="admin-case-muted">{bn ? "ফলাফল রেকর্ডের অনুমতি নেই।" : "You do not have permission to record the case outcome."}</p>}
          </section>

          <section id="case-documents" className="admin-case-panel" role="tabpanel" aria-labelledby="case-tab-case-documents" tabIndex={0}>
            <h4>{bn ? "নথি ও audit history" : "Documents and audit history"}</h4>
            <div className="admin-case-member-list">
              {detail.documents.map((document) => <div key={document.id}>
                <span><strong>{document.filename}</strong><small>{document.document_type} · {document.visibility} · {document.scan_status} · {document.uploaded_by}</small></span>
                {canManageDocuments && <a className="text-link" href={apiUrl("/api/v1/admin/cases/" + detail.id + "/documents/" + document.id + "/download")}>{bn ? "ডাউনলোড" : "Download"} ↗</a>}
              </div>)}
              {detail.documents.length === 0 && <small>{bn ? "কোনো নথি নেই।" : "No documents uploaded."}</small>}
            </div>
            {canManageDocuments && <form className="portal-upload" onSubmit={uploadStaffDocument}>
              <label>{bn ? "কেস নথি আপলোড" : "Upload a case document"}
                <input name="document" type="file" required accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png" />
              </label>
              <div className="form-grid">
                <select name="document_type" defaultValue="supporting"><option value="supporting">Supporting</option><option value="submission">Submission</option><option value="correspondence">Correspondence</option><option value="order">Order</option><option value="institution_consent">Institution consent (staff only)</option><option value="settlement_agreement">Settlement agreement</option><option value="other">Other</option></select>
                <select name="visibility" defaultValue="case_members"><option value="case_members">Case members</option><option value="partner_shared">Partner shared</option><option value="staff_only">Staff only</option></select>
              </div>
              <button className="button button-outline" type="submit" disabled={busy}>{bn ? "স্ক্যান করে আপলোড" : "Scan and upload"} ↗</button>
            </form>}
            <div className="admin-case-audit">
              {audit.map((item) => <article key={item.id}>
                <strong>{item.action}</strong><span>{item.actor ?? "System"} · {new Date(item.created_at).toLocaleString()}</span>
              </article>)}
              {audit.length === 0 && <small>{bn ? "এখনো কোনো audit event নেই।" : "No audit events yet."}</small>}
            </div>
          </section>
        </>}
      </section>
    </div>
    <p className="intake-disclaimer">{bn ? "কেস নিবন্ধন, mediator appointment বা hearing schedule কোনো আইনি ফলাফল নিশ্চিত করে না। প্রযোজ্য বিধিমালা ও পক্ষসমূহের প্রয়োজনীয় লিখিত সম্মতি অনুসরণ করতে হবে।" : "Case registration, mediator appointment and hearing scheduling do not guarantee any legal outcome. Applicable Rules and required written consent must always be observed."}</p>
  </div>;
}
