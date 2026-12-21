import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PanelDirectory from "@/components/panel-directory";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function PanelsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const bn = locale === "bn";

  return (
    <div className="inner-page panels-page">
      <section className="inner-hero panels-hero">
        <div className="panels-hero-inner">
          <span className="section-index">MEDIATION / INSTITUTIONAL PANEL</span>
          <h1>ADR Panel</h1>
          <p>
            {bn
              ? "বাণিজ্যিক, আর্থিক ও প্রাতিষ্ঠানিক বিরোধে নিরপেক্ষ সংলাপকে সহায়তা করার জন্য গঠিত পেশাগত Mediator Panel। সদস্যদের পরিচিতি ও প্যানেলভিত্তিক তথ্য এখানে দেখুন।"
              : "A professional mediator directory supporting impartial dialogue in commercial, financial and institutional disputes. Explore member profiles and panel information below."}
          </p>
          <div className="panels-hero-principles" aria-label={bn ? "প্যানেল পর্যালোচনার ক্ষেত্র" : "Panel review considerations"}>
            <span><b>01</b>{bn ? "যোগ্যতা" : "Qualifications"}</span>
            <span><b>02</b>{bn ? "অভিজ্ঞতা" : "Experience"}</span>
            <span><b>03</b>{bn ? "নিরপেক্ষতা" : "Impartiality"}</span>
            <span><b>04</b>{bn ? "স্বার্থের সংঘাত যাচাই" : "Conflict review"}</span>
          </div>
        </div>
        <div className="panels-hero-seal" aria-hidden="true">
          <div><span>LLCA</span><strong>ADR</strong><small>MEDIATION PANEL</small></div>
        </div>
      </section>

      <section className="section-block panels-directory-section">
        <PanelDirectory locale={locale} />
      </section>
    </div>
  );
}
