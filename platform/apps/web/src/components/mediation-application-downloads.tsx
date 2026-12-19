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
      });

    return () => {
      active = false;
    };
  }, []);

  if (documents.length === 0) return null;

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
    </section>
  );
}
