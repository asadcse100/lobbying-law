import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminIntake from "@/components/admin-intake";
import AdminWorkspaceShell from "@/components/admin-workspace-shell";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function AdminIntakePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AdminWorkspaceShell locale={locale} active="intake"><AdminIntake locale={locale} /></AdminWorkspaceShell>;
}
