import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminIntake from "@/components/admin-intake";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function AdminIntakePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <div className="inner-page admin-dashboard-page"><section className="section-block"><AdminIntake locale={locale} /></section></div>;
}
