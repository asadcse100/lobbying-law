import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminCaseManagement from "@/components/admin-case-management";
import AdminWorkspaceShell from "@/components/admin-workspace-shell";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function AdminCasesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AdminWorkspaceShell locale={locale} active="cases"><AdminCaseManagement locale={locale} /></AdminWorkspaceShell>;
}
