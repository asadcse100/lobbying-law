import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { isLocale, locales } from "@/lib/locale";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import MediationAssistantWidget from "@/components/mediation-assistant-widget";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function LocaleLayout({ children, params }: Readonly<{ children: ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <div lang={locale} className="site-shell">
      <SiteHeader locale={locale} />
      <main>{children}</main>
      <SiteFooter locale={locale} />
      <MediationAssistantWidget locale={locale} />
    </div>
  );
}
