import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import ManagedLegalPage from "@/components/managed-legal-page";
import LegalDocumentFallback from "@/components/legal-document-fallback";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <ManagedLegalPage
      locale={locale}
      type="terms_of_use"
      fallback={<LegalDocumentFallback locale={locale} type="terms_of_use" />}
    />
  );
}
