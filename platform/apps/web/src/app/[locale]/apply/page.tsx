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
      <section className="inner-hero">
        <span className="section-index">MEDIATION / INITIAL REQUEST</span>
        <h1>{bn ? "মধ্যস্থতার জন্য আবেদন" : "Apply for Mediation"}</h1>
        <p>
          {bn
            ? "এই পেজেই ধাপে ধাপে অনলাইনে আবেদন পূরণ ও জমা দিন। PDF ডাউনলোড বা আপলোড করার প্রয়োজন নেই।"
            : "Complete and submit your mediation request online in five guided steps. No PDF download or upload is required."}
        </p>
      </section>

      <section className="section-block">
        <MediationOnlineApplication locale={locale} />
      </section>
    </div>
  );
}
