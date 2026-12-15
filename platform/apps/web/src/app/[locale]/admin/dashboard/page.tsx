import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminDashboard from "@/components/admin-dashboard";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function AdminDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <div className="inner-page admin-dashboard-page"><section className="section-block"><AdminDashboard locale={locale} /></section></div>;
}
