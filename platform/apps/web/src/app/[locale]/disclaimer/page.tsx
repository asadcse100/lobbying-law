import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import ManagedLegalPage from "@/components/managed-legal-page";
import LegalDocumentFallback from "@/components/legal-document-fallback";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function DisclaimerPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <ManagedLegalPage
      locale={locale}
      type="disclaimer"
      fallback={<LegalDocumentFallback locale={locale} type="disclaimer" />}
    />
  );
}
