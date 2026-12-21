import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminAuthShell from "@/components/admin-auth-shell";
import AdminLoginForm from "@/components/admin-login-form";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function MediatorLoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AdminAuthShell locale={locale} page="login" audience="mediator"><AdminLoginForm locale={locale} audience="mediator" /></AdminAuthShell>;
}
