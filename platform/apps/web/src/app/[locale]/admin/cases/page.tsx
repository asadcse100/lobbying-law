import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminCaseManagement from "@/components/admin-case-management";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function AdminCasesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <div className="inner-page admin-dashboard-page"><section className="section-block"><AdminCaseManagement locale={locale} /></section></div>;
}
