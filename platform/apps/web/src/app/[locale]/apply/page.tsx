import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import AdrRequestForm from "@/components/adr-request-form";
import MediationApplicationDownloads from "@/components/mediation-application-downloads";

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
            ? "প্রাথমিক তথ্য জমা দিন। আমাদের টিম বিষয়টি পর্যালোচনা করে প্রযোজ্য প্রক্রিয়া ও প্রয়োজনীয় পরবর্তী পদক্ষেপ জানাবে।"
            : "Submit initial information for review. Our team will explain the applicable process and any next steps."}
        </p>
      </section>

      <section className="section-block form-section">
        <div className="form-intro">
          <span className="section-index">01 / APPLICATION INTAKE</span>
          <h2>{bn ? "আপনার তথ্য" : "Your information"}</h2>
          <p>
            {bn
              ? "আবেদন জমা দেওয়া মানেই মামলা গ্রহণ বা মধ্যস্থতা শুরু নয়। যাচাই ও প্রয়োজনীয় পক্ষসমূহের পারস্পরিক লিখিত সম্মতি প্রযোজ্য।"
              : "Submitting this request does not mean a case has been accepted or mediation has commenced. Screening and the required mutual written consent are still necessary."}
          </p>
          <MediationApplicationDownloads locale={locale} />
        </div>
        <AdrRequestForm locale={locale} />
      </section>
    </div>
  );
}
