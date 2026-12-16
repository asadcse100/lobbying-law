import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PortalWorkspace from "@/components/portal-workspace";
import Link from "next/link";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function PortalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const bn = locale === "bn";
  return <div className="inner-page portal-page">
    <section className="inner-hero">
      <span className="section-index">LLCA / SECURE CASE PORTAL</span>
      <h1>{bn ? "নিরাপদ কেস পোর্টাল" : "Secure case portal"}</h1>
      <p>{bn ? "যাচাইকৃত আমন্ত্রণ, সক্রিয় অ্যাকাউন্ট এবং authenticator MFA সম্পন্ন হলে আপনার অনুমোদিত কেস এখানে দেখা যাবে।" : "Your authorised cases appear here after a verified invitation, account activation and authenticator MFA."}</p>
    </section>
    <section className="section-block portal-workspace-section">
      <div className="portal-documents-entry"><Link className="button button-outline" href={"/" + locale + "/portal/documents"}>{bn ? "আমার ডকুমেন্ট ভল্ট" : "Open my document vault"} ↗</Link></div><PortalWorkspace locale={locale} />
    </section>
  </div>;
}
