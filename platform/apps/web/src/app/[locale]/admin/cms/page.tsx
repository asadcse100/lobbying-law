import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminWorkspaceShell from "@/components/admin-workspace-shell";
import AdminCmsManager from "@/components/admin-cms-manager";
const allowedTypes = ["page", "insight", "faq", "announcement", "specialist_capability", "practice_area", "case_study", "credential", "resource", "publication", "career", "governance", "panel_member", "board_member", "team_member", "mission_value", "organogram", "privacy_policy", "terms_of_use", "disclaimer", "cookie_notice"];
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ type?: string }> }) {
  const [{ locale }, { type }] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();
  const initialType = allowedTypes.includes(type ?? "") ? (type ?? "") : "";
  return <AdminWorkspaceShell locale={locale} active="cms"><AdminCmsManager key={initialType || "all"} locale={locale} initialType={initialType} /></AdminWorkspaceShell>;
}
