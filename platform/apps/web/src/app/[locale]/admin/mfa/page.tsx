import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminMfaSetup from "@/components/admin-mfa-setup";
import AdminAuthShell from "@/components/admin-auth-shell";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function AdminMfaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AdminAuthShell locale={locale} page="mfa" audience="account"><AdminMfaSetup locale={locale} /></AdminAuthShell>;
}
