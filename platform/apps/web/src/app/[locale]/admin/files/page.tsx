import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminWorkspaceShell from "@/components/admin-workspace-shell";
import AdminFileManager from "@/components/admin-file-manager";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function AdminFilesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <AdminWorkspaceShell locale={locale} active="files">
      <AdminFileManager locale={locale} />
    </AdminWorkspaceShell>
  );
}
