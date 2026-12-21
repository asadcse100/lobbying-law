import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import ManagedLegalPage from "@/components/managed-legal-page";
import LegalDocumentFallback from "@/components/legal-document-fallback";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function CookiesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <ManagedLegalPage
      locale={locale}
      type="cookie_notice"
      fallback={<LegalDocumentFallback locale={locale} type="cookie_notice" />}
    />
  );
}
