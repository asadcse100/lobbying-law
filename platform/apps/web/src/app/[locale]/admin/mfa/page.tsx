import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminMfaSetup from "@/components/admin-mfa-setup";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function AdminMfaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <div className="inner-page admin-auth-page"><section className="section-block"><AdminMfaSetup locale={locale} /></section></div>;
}
