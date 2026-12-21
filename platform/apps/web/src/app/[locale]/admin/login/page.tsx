import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminLoginForm from "@/components/admin-login-form";
import AdminAuthShell from "@/components/admin-auth-shell";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function AdminLoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AdminAuthShell locale={locale} page="login" audience="staff"><AdminLoginForm locale={locale} audience="staff" /></AdminAuthShell>;
}
