import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedOrganogram from "@/components/published-organogram";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function OrganogramPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";
  return <div className="inner-page organogram-page">
    <section className="inner-hero">
      <span className="section-index">THE COMPANY / GOVERNANCE</span>
      <h1>{bn ? "কোম্পানির অর্গানোগ্রাম" : "Company Organogram"}</h1>
      <p>{bn ? "কোম্পানির নেতৃত্ব, বিভাগ ও reporting structure-এর অনুমোদিত বিন্যাস।" : "The approved leadership, departmental and reporting structure of the company."}</p>
    </section>
    <section className="section-block">
      <div className="section-heading"><div><span className="section-index">01 / ORGANISATIONAL STRUCTURE</span><h2>{bn ? "নেতৃত্ব ও দায়িত্বের কাঠামো" : "Leadership and reporting structure"}</h2></div><p>{bn ? "শুধু অনুমোদিত ও Published তথ্য এখানে প্রদর্শিত হয়।" : "Only approved and published organisational information is displayed here."}</p></div>
      <PublishedOrganogram locale={locale} />
    </section>
  </div>;
}
