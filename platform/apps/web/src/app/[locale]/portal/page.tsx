import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function PortalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero">
      <span className="section-index">LLCA / SECURE CASE PORTAL</span>
      <h1>{bn ? "নিরাপদ কেস পোর্টাল" : "Secure case portal"}</h1>
      <p>{bn ? "ব্যাংক, সংশ্লিষ্ট পক্ষ ও অনুমোদিত প্রতিনিধিদের জন্য invitation-only নিরাপদ কেস-অ্যাক্সেস ব্যবস্থা প্রস্তুত করা হচ্ছে।" : "An invitation-only secure case workspace for banks, parties and authorised representatives is being prepared."}</p>
    </section>
    <section className="section-block portal-notice">
      <div className="portal-panel">
        <span className="section-index">ACCESS CONTROLLED</span>
        <h2>{bn ? "যাচাইকৃত আমন্ত্রণ ও MFA প্রয়োজন" : "Verified invitation and MFA required"}</h2>
        <p>{bn ? "কেস পোর্টালে public self-registration নেই। অ্যাকাউন্ট চালু হলে LLCA যাচাইকৃত ব্যবহারকারীকে নিরাপদ invitation পাঠাবে।" : "There is no public self-registration. LLCA will invite verified users through a controlled onboarding process."}</p>
        <p>{bn ? "এই পোর্টালে কেস নথি বা পরিচয়পত্র সাধারণ ইমেইলে পাঠাবেন না।" : "Do not send case files or identity documents through ordinary email."}</p>
        <div className="hero-buttons">
          <Link className="button" href={"/" + locale + "/admin/login"}>{bn ? "কর্মীদের লগইন" : "Staff sign in"} ↗</Link>
          <a className="button button-outline" href="mailto:info@lobbyingandlaw.com">{bn ? "LLCA-এর সঙ্গে যোগাযোগ" : "Contact LLCA"} ↗</a>
        </div>
      </div>
    </section>
  </div>;
}
