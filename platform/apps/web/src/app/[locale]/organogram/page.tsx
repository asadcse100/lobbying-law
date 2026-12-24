import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedOrganogram from "@/components/published-organogram";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function OrganogramPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";

  return (
    <div className="inner-page organogram-page">
      <section className="section-block organogram-main-section">
        <div className="organogram-page-heading">
          <div className="organogram-page-heading-title">
            <span className="section-index">{bn ? "কোম্পানি / গভর্ন্যান্স" : "THE COMPANY / GOVERNANCE"}</span>
            <h1>{bn ? "কোম্পানির অর্গানোগ্রাম" : "Company Organogram"}</h1>
          </div>
          <p>
            {bn
              ? "কোম্পানির অনুমোদিত নেতৃত্ব, বিভাগ এবং রিপোর্টিং কাঠামো।"
              : "The approved leadership, departmental and reporting structure of the company."}
          </p>
        </div>
        <PublishedOrganogram locale={locale} />
      </section>
    </div>
  );
}
