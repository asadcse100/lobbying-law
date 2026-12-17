import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminWorkspaceShell from "@/components/admin-workspace-shell";
import AdminProfessionalApplications from "@/components/admin-professional-applications";
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export default async function AdminApplicationsPage({ params }: { params: Promise<{ locale: string }> }) {
 const { locale } = await params; if (!isLocale(locale)) notFound();
 return <AdminWorkspaceShell locale={locale} active="applications"><AdminProfessionalApplications locale={locale} /></AdminWorkspaceShell>;
}
