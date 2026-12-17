import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminWorkspaceShell from "@/components/admin-workspace-shell";
import AdminPaymentManager from "@/components/admin-payment-manager";
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export default async function AdminPaymentsPage({ params }: { params: Promise<{ locale: string }> }) {
 const { locale } = await params; if (!isLocale(locale)) notFound();
 return <AdminWorkspaceShell locale={locale} active="payments"><AdminPaymentManager locale={locale} /></AdminWorkspaceShell>;
}
