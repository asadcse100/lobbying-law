import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminLoginForm from "@/components/admin-login-form";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function AdminLoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <div className="inner-page admin-auth-page"><section className="section-block"><AdminLoginForm locale={locale} /></section></div>;
}
