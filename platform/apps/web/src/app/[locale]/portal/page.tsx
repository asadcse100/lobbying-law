import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PortalWorkspace from "@/components/portal-workspace";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function PortalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return <div className="inner-page portal-documents-theme">
    <section className="section-block portal-workspace-section">
      <PortalWorkspace locale={locale} />
    </section>
  </div>;
}
