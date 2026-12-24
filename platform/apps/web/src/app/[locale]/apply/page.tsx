import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import MediationOnlineApplication from "@/components/mediation-online-application";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function ApplyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";

  return (
    <div className="inner-page">
      <section className="section-block">
        <MediationOnlineApplication locale={locale} />
      </section>
    </div>
  );
}
