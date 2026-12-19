"use client";

import { useRef, useState, type FormEvent } from "react";
import type { Locale } from "@/lib/locale";

type ApplicationType = "one_party" | "multi_party";

type SubmissionResponse = {
  message?: string;
  data?: {
    reference: string;
    status: string;
  };
  errors?: Record<string, string[]>;
};

export default function MediationApplicationUpload({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [applicationType, setApplicationType] = useState<ApplicationType | "">("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!applicationType || !file) {
      setError(bn ? "আবেদনের ধরন নির্বাচন করে পূরণ করা PDF ফাইলটি যুক্ত করুন।" : "Choose the application type and attach your completed PDF.");
      return;
    }

    setBusy(true);
    setError("");
    setReference("");

    const form = new FormData();
    form.set("application_type", applicationType);
    form.set("file", file);

    try {
      const response = await fetch("/api/v1/public/mediation-applications", {
        method: "POST",
        credentials: "same-origin",
        headers: { Accept: "application/json" },
        body: form,
      });

      const result = await response.json() as SubmissionResponse;
      if (!response.ok) {
        const validationMessage = result.errors
          ? Object.values(result.errors).flat().join(" ")
          : result.message;
        throw new Error(validationMessage || (bn ? "আবেদন জমা দেওয়া যায়নি।" : "Unable to submit the application."));
      }

      setReference(result.data?.reference ?? "");
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
    } catch (caught) {
      setError(caught instanceof Error
        ? caught.message
        : (bn ? "নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।" : "A network error occurred. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="mediation-upload-form" onSubmit={submit}>
      <div>
        <span className="section-index">02 / SUBMIT APPLICATION</span>
        <h3>{bn ? "পূরণ করা আবেদন আপলোড করুন" : "Upload completed application"}</h3>
        <p>
          {bn
            ? "PDF ডাউনলোড করে প্রয়োজনীয় সব তথ্য পূরণ করুন। এরপর কোন ধরনের আবেদন জমা দিচ্ছেন তা নির্বাচন করে পূরণ করা PDF ফাইলটি আপলোড করুন।"
            : "Complete all required information in the downloaded PDF. Then select the form type and upload the completed document."}
        </p>
      </div>

      <label>
        {bn ? "আবেদনের ধরন" : "Application type"}
        <select
          required
          value={applicationType}
          onChange={(event) => setApplicationType(event.target.value as ApplicationType | "")}
        >
          <option value="" disabled>{bn ? "ফরমের ধরন নির্বাচন করুন" : "Select application type"}</option>
          <option value="one_party">{bn ? "এক পক্ষের আবেদন" : "Mediation Application Form for One Party"}</option>
          <option value="multi_party">{bn ? "একাধিক পক্ষের আবেদন" : "Mediation Application Form for Multi Party"}</option>
        </select>
      </label>

      <label>
        {bn ? "পূরণ করা আবেদন PDF (সর্বোচ্চ ২০ MB)" : "Completed application PDF (maximum 20 MB)"}
        <input
          ref={fileInput}
          type="file"
          accept=".pdf,application/pdf"
          required
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
      </label>
      <small className="mediation-upload-file-name">
        {file?.name ?? (bn ? "শুধুমাত্র PDF ফাইল গ্রহণ করা হবে।" : "PDF files only. Maximum file size: 20 MB.")}
      </small>

      <div className="form-warning">
        <strong>{bn ? "গোপনীয়তা:" : "Confidentiality:"}</strong>{" "}
        {bn
          ? "আপনার দেওয়া PDF নিরাপদ private storage-এ রাখা হবে এবং অনুমোদিত Intake/Admin কর্মীরাই এটি দেখতে পারবেন।"
          : "Your PDF is stored in private storage and can only be accessed by authorised Intake/Admin staff."}
      </div>

      <button className="button" type="submit" disabled={busy || !applicationType || !file}>
        {busy
          ? (bn ? "আপলোড হচ্ছে…" : "Uploading…")
          : (bn ? "আবেদন জমা দিন" : "Submit application")} ↗
      </button>

      {error && <p className="form-error" role="alert">{error}</p>}
      {reference && (
        <div className="form-success" role="status">
          <strong>{bn ? "আপনার আবেদন গ্রহণ করা হয়েছে" : "Application received"}</strong>
          <span>{bn ? "রেফারেন্স নম্বর:" : "Reference number:"} <b>{reference}</b></span>
          <small>
            {bn
              ? "এটি প্রাথমিক যাচাইয়ের জন্য গ্রহণ করা হয়েছে; এর অর্থ মধ্যস্থতা শুরু হয়েছে এমন নয়।"
              : "The document has been received for initial review. This does not mean mediation has commenced."}
          </small>
        </div>
      )}
    </form>
  );
}
