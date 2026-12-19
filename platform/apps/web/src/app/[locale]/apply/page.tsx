import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import MediationApplicationDownloads from "@/components/mediation-application-downloads";
import MediationApplicationUpload from "@/components/mediation-application-upload";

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
            ? "সঠিক আবেদন ফরমটি ডাউনলোড করে পূরণ করুন এবং পূরণ করা PDF ফাইলটি অনলাইনে জমা দিন।"
            : "Download the appropriate application form, complete the PDF, and submit the completed document securely online."}
        </p>
      </section>

      <section className="section-block form-section mediation-application-section">
        <div className="form-intro">
          <span className="section-index">01 / APPLICATION DOCUMENTS</span>
          <h2>{bn ? "আপনার তথ্য" : "Your information"}</h2>
          <p>
            {bn
              ? "Applicant type, Organization, নাম, Email, Phone, Dispute category, Counterparty, Claim amount range এবং Brief dispute summary—সব তথ্য PDF ফরমের মধ্যেই পূরণ করুন। এক পক্ষ বা একাধিক পক্ষের জন্য সঠিক ফরমটি বেছে নিন।"
              : "Complete the applicant type, organisation, name, email, phone, dispute category, counterparty, claim amount range and brief dispute summary inside the PDF. Select the appropriate form for one party or multiple parties."}
          </p>
          <MediationApplicationDownloads locale={locale} />
        </div>
        <MediationApplicationUpload locale={locale} />
      </section>
    </div>
  );
}
