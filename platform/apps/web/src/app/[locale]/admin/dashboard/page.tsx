import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminDashboard from "@/components/admin-dashboard";
import AdminWorkspaceShell from "@/components/admin-workspace-shell";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function AdminDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AdminWorkspaceShell locale={locale} active="dashboard"><AdminDashboard locale={locale} /></AdminWorkspaceShell>;
}
