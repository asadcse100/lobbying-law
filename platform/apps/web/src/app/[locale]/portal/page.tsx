import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PortalWorkspace from "@/components/portal-workspace";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function PortalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const bn = locale === "bn";
  return <div className="inner-page portal-page">
    <section className="inner-hero portal-hero">
      <div className="portal-hero-copy">
        <span className="section-index">LLCA / SECURE CASE PORTAL</span>
        <h1>{bn ? "নিরাপদ কেস পোর্টাল" : "Secure case portal"}</h1>
        <p>{bn ? "যাচাইকৃত আমন্ত্রণ, সক্রিয় অ্যাকাউন্ট এবং authenticator MFA সম্পন্ন হলে আপনার অনুমোদিত কেস এখানে দেখা যাবে।" : "Your authorised cases appear here after a verified invitation, account activation and authenticator MFA."}</p>
        <div className="portal-hero-highlights">
          <div><span>01</span><strong>{bn ? "যাচাইকৃত প্রবেশ" : "Verified access"}</strong><small>{bn ? "আমন্ত্রণ ও MFA" : "Invitation and MFA"}</small></div>
          <div><span>02</span><strong>{bn ? "কেসের অগ্রগতি" : "Case progress"}</strong><small>{bn ? "ধাপ ও কার্যক্রম" : "Stages and activity"}</small></div>
          <div><span>03</span><strong>{bn ? "নিরাপদ নথি" : "Secure documents"}</strong><small>{bn ? "অনুমোদিত ফাইল বিনিময়" : "Authorised file exchange"}</small></div>
        </div>
      </div>
      <aside className="portal-hero-visual" aria-hidden="true">
        <div className="portal-hero-orbit">
          <span>LLCA</span>
          <strong>{bn ? <>নিরাপদ<br />কেস পোর্টাল</> : <>PRIVATE<br />CASE<br />PORTAL</>}</strong>
          <small>CONFIDENTIAL WORKSPACE</small>
        </div>
        <div className="portal-hero-visual-footer"><span>SECURE ACCESS</span><span>01 / 03</span></div>
      </aside>
    </section>
    <section className="section-block portal-workspace-section">
      <PortalWorkspace locale={locale} />
    </section>
  </div>;
}
