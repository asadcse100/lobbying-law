import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminWorkspaceShell from "@/components/admin-workspace-shell";
import AdminAiManagement from "@/components/admin-ai-management";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function AdminAiPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <AdminWorkspaceShell locale={locale} active="ai">
      <AdminAiManagement locale={locale} />
    </AdminWorkspaceShell>
  );
}
