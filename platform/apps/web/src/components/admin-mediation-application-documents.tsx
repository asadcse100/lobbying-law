"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Slot = "application_form" | "mediation_guidelines";
type DocumentConfig = {
  slot: Slot;
  title: string;
  title_bn: string;
  description: string | null;
  description_bn: string | null;
  is_active: boolean;
  file_name: string | null;
  size_bytes: number | null;
  uploaded_at: string | null;
};

const DEFAULT_DOCUMENTS: DocumentConfig[] = [
  {
    slot: "application_form",
    title: "Mediation Application Form for One Party",
    title_bn: "এক পক্ষের জন্য মধ্যস্থতার আবেদন ফরম",
    description: "For an application submitted by one requesting party.",
    description_bn: "একজন আবেদনকারীর পক্ষ থেকে জমা দেওয়া আবেদনের জন্য।",
    is_active: false,
    file_name: null,
    size_bytes: null,
    uploaded_at: null,
  },
  {
    slot: "mediation_guidelines",
    title: "Mediation Application Form for Multi Party",
    title_bn: "একাধিক পক্ষের জন্য মধ্যস্থতার আবেদন ফরম",
    description: "For an application submitted jointly by two or more requesting parties.",
    description_bn: "দুই বা ততোধিক আবেদনকারী যৌথভাবে আবেদন করলে এই ফরম ব্যবহার করুন।",
    is_active: false,
    file_name: null,
    size_bytes: null,
    uploaded_at: null,
  },
];

function formatSize(bytes: number | null): string {
  if (!bytes) return "";
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function AdminMediationApplicationDocuments({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [documents, setDocuments] = useState(DEFAULT_DOCUMENTS);
  const [files, setFiles] = useState<Partial<Record<Slot, File>>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<Slot | "">("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest<{ data: DocumentConfig[] }>("/api/v1/admin/settings/mediation-documents")
      .then((result) => {
        if (active) setDocuments(result.data);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load documents.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function update(slot: Slot, changes: Partial<DocumentConfig>) {
    setDocuments((current) => current.map((document) =>
      document.slot === slot ? { ...document, ...changes } : document,
    ));
  }

  async function save(event: FormEvent<HTMLFormElement>, document: DocumentConfig) {
    event.preventDefault();
    setBusy(document.slot);
    setError("");
    setNotice("");

    const body = new FormData();
    body.set("title", document.title);
    body.set("title_bn", document.title_bn);
    body.set("description", document.description ?? "");
    body.set("description_bn", document.description_bn ?? "");
    body.set("is_active", document.is_active ? "1" : "0");
    if (files[document.slot]) body.set("file", files[document.slot] as File);

    try {
      const result = await apiRequest<{ data: DocumentConfig }>(
        `/api/v1/admin/settings/mediation-documents/${document.slot}`,
        { method: "POST", csrf: true, body },
      );
      update(document.slot, result.data);
      setFiles((current) => {
        const next = { ...current };
        delete next[document.slot];
        return next;
      });
      setNotice(bn ? "ডকুমেন্ট সংরক্ষণ হয়েছে।" : "Document settings saved.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save document.");
    } finally {
      setBusy("");
    }
  }

  async function remove(document: DocumentConfig) {
    if (!window.confirm(bn ? "এই PDF ডকুমেন্টটি স্থায়ীভাবে মুছে ফেলবেন?" : "Permanently remove this PDF document?")) return;
    setBusy(document.slot);
    setError("");
    setNotice("");

    try {
      await apiRequest(
        `/api/v1/admin/settings/mediation-documents/${document.slot}`,
        { method: "DELETE", csrf: true },
      );
      update(document.slot, {
        ...DEFAULT_DOCUMENTS.find((item) => item.slot === document.slot)!,
      });
      setFiles((current) => {
        const next = { ...current };
        delete next[document.slot];
        return next;
      });
      setNotice(bn ? "PDF ডকুমেন্ট সরানো হয়েছে।" : "PDF document removed.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to remove document.");
    } finally {
      setBusy("");
    }
  }

  return (
    <section id="settings-mediation-documents" className="admin-management-card admin-mediation-documents">
      <div className="admin-management-heading">
        <div>
          <h3>{bn ? "মধ্যস্থতার আবেদন ডকুমেন্ট" : "Mediation application documents"}</h3>
          <p>
            {bn
              ? "Manual Apply পেজে আবেদনকারীদের জন্য প্রদর্শিত One Party ও Multi Party PDF পরিচালনা করুন।"
              : "Manage the One Party and Multi Party PDF forms displayed on the Manual Apply page."}
          </p>
        </div>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="form-success" role="status">{notice}</p>}
      {loading ? (
        <p className="admin-management-note">{bn ? "ডকুমেন্ট লোড হচ্ছে…" : "Loading document settings…"}</p>
      ) : (
        <div className="admin-mediation-documents-grid">
          {documents.map((document) => (
            <form
              className="admin-mediation-document-card"
              key={document.slot}
              onSubmit={(event) => void save(event, document)}
            >
              <h4>
                {document.slot === "application_form"
                  ? (bn ? "১. এক পক্ষের আবেদন ফরম" : "1. One-party application form")
                  : (bn ? "২. একাধিক পক্ষের আবেদন ফরম" : "2. Multi-party application form")}
              </h4>
              <p>
                {document.slot === "application_form"
                  ? (bn ? "একজন আবেদনকারী নিজের পক্ষ থেকে আবেদন জমা দিলে এই ফরম ব্যবহার করুন।" : "Use this form when one requesting party is submitting the application.")
                  : (bn ? "দুই বা ততোধিক আবেদনকারী যৌথভাবে আবেদন জমা দিলে এই ফরম ব্যবহার করুন।" : "Use this form when two or more requesting parties are submitting the application jointly.")}
              </p>

              {document.file_name && (
                <div className="admin-mediation-file-current">
                  <strong>{bn ? "বর্তমান ফাইল:" : "Current file:"}</strong> {document.file_name}
                  {document.size_bytes ? <> · {formatSize(document.size_bytes)}</> : null}
                </div>
              )}

              <div className="admin-mediation-document-fields">
                <label>
                  {bn ? "শিরোনাম (English)" : "Display title (English)"}
                  <input required maxLength={190} value={document.title} onChange={(event) => update(document.slot, { title: event.target.value })} />
                </label>
                <label>
                  {bn ? "শিরোনাম (বাংলা)" : "Display title (Bangla)"}
                  <input required maxLength={190} value={document.title_bn} onChange={(event) => update(document.slot, { title_bn: event.target.value })} />
                </label>
                <label>
                  {bn ? "বর্ণনা (English, optional)" : "Description (English, optional)"}
                  <textarea rows={2} maxLength={2000} value={document.description ?? ""} onChange={(event) => update(document.slot, { description: event.target.value })} />
                </label>
                <label>
                  {bn ? "বর্ণনা (বাংলা, optional)" : "Description (Bangla, optional)"}
                  <textarea rows={2} maxLength={2000} value={document.description_bn ?? ""} onChange={(event) => update(document.slot, { description_bn: event.target.value })} />
                </label>
                <label>
                  {bn ? "PDF ফাইল (সর্বোচ্চ ২০ MB)" : "PDF file (maximum 20 MB)"}
                  <input type="file" accept=".pdf,application/pdf" onChange={(event) => setFiles((current) => ({
                    ...current,
                    [document.slot]: event.target.files?.[0],
                  }))} />
                </label>
                <small className="admin-mediation-document-help">
                  {files[document.slot]?.name ?? (bn ? "নতুন PDF না দিলে বর্তমান ফাইল অপরিবর্তিত থাকবে।" : "Leave the file empty to keep the currently uploaded PDF.")}
                </small>
                <label className="admin-mediation-document-toggle">
                  <input type="checkbox" checked={document.is_active} onChange={(event) => update(document.slot, { is_active: event.target.checked })} />
                  {bn ? "Apply page-এ দেখান ও ডাউনলোড চালু রাখুন" : "Show on Apply page and allow downloads"}
                </label>
                <div className="admin-mediation-document-actions">
                  <button className="button" type="submit" disabled={busy !== "" || (!document.file_name && !files[document.slot])}>
                    {busy === document.slot ? (bn ? "সংরক্ষণ হচ্ছে…" : "Saving…") : (bn ? "সংরক্ষণ করুন" : "Save document")}
                  </button>
                  {document.file_name && (
                    <button className="button button-outline" type="button" disabled={busy !== ""} onClick={() => void remove(document)}>
                      {bn ? "PDF মুছুন" : "Remove PDF"}
                    </button>
                  )}
                </div>
              </div>
            </form>
          ))}
        </div>
      )}
      <p className="admin-management-note">
        {bn
          ? "শুধু PDF ফাইল গ্রহণ করা হবে (সর্বোচ্চ ২০ MB)। ফাইল private storage-এ রাখা হয়; inactive বা সরানো ফাইল public download করা যায় না।"
          : "Only PDF files are accepted (maximum 20 MB). Files are kept in private storage; inactive or removed files cannot be downloaded publicly."}
      </p>
    </section>
  );
}
