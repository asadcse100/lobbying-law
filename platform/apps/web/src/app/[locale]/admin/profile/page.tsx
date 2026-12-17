import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdminWorkspaceShell from "@/components/admin-workspace-shell";
import AdminProfileSettings from "@/components/admin-profile-settings";
export function generateStaticParams(){return locales.map(locale=>({locale}));}
export default async function Page({params}:{params:Promise<{locale:string}>}){const {locale}=await params;if(!isLocale(locale))notFound();return <AdminWorkspaceShell locale={locale} active="profile"><AdminProfileSettings locale={locale}/></AdminWorkspaceShell>;}
