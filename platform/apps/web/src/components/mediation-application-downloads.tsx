"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";

type PublicDocument = {
  id: number;
  slot: string;
  title: string;
  title_bn: string;
  description: string | null;
  description_bn: string | null;
  original_filename: string;
  size_bytes: number;
};

export default function MediationApplicationDownloads({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [documents, setDocuments] = useState<PublicDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const requiredForms = [
    { slot: "application_form", en: "One Party Form", bn: "এক পক্ষের আবেদন ফরম" },
    { slot: "mediation_guidelines", en: "Multi Party Form", bn: "একাধিক পক্ষের আবেদন ফরম" },
  ];
  const missingForms = requiredForms.filter((form) => !documents.some((document) => document.slot === form.slot));

  useEffect(() => {
    let active = true;
    fetch("/api/v1/public/mediation-application-documents", {
      headers: { Accept: "application/json" },
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load application documents.");
        return response.json() as Promise<{ data: PublicDocument[] }>;
      })
      .then((result) => {
        if (active) setDocuments(result.data);
      })
      .catch(() => {
        if (active) setDocuments([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mediation-downloads" aria-label={bn ? "আবেদন সংক্রান্ত PDF" : "Mediation application PDFs"}>
      <div className="mediation-downloads-heading">
        <strong>{bn ? "প্রয়োজনীয় ডকুমেন্ট" : "Application documents"}</strong>
        <small>
          {bn
            ? "আবেদনের আগে প্রয়োজনীয় PDF ফাইলগুলো ডাউনলোড করে দেখুন।"
            : "Download and review these PDF documents before submitting your application."}
        </small>
      </div>
      {loading ? (
        <p className="mediation-download-empty" role="status">
          {bn ? "আবেদন ফরম লোড হচ্ছে…" : "Loading application forms…"}
        </p>
      ) : documents.length === 0 ? (
        <p className="mediation-download-empty" role="status">
          {bn
            ? "অফিশিয়াল আবেদন ফরম বর্তমানে ডাউনলোডের জন্য প্রকাশিত নেই। অনুগ্রহ করে LLCA-এর সঙ্গে যোগাযোগ করুন।"
            : "The official application forms are not currently available for download. Please contact LLCA before submitting a manual application."}
        </p>
      ) : (
        <>
          {documents.map((document) => {
            const title = bn ? document.title_bn : document.title;
            const description = bn ? document.description_bn : document.description;
            return (
              <a
                className="mediation-download-card"
                href={`/api/v1/public/mediation-application-documents/${document.id}/download`}
                key={document.id}
                aria-label={`${bn ? "ডাউনলোড করুন" : "Download"}: ${title}`}
              >
                <span className="mediation-download-pdf" aria-hidden="true">PDF</span>
                <span className="mediation-download-copy">
                  <strong>{title}</strong>
                  {description && <small>{description}</small>}
                  <small>{document.original_filename}</small>
                </span>
                <span className="mediation-download-action">{bn ? "ডাউনলোড ↗" : "Download PDF ↗"}</span>
              </a>
            );
          })}
          {missingForms.length > 0 && (
            <p className="mediation-download-empty" role="status">
              {bn
                ? `এই ফরমগুলো বর্তমানে প্রকাশিত নেই: ${missingForms.map((form) => form.bn).join(" ও ")}।`
                : `These official forms are not currently published: ${missingForms.map((form) => form.en).join(", ")}.`}
            </p>
          )}
        </>
      )}
    </section>
  );
}
