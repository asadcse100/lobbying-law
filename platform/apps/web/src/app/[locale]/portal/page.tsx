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
      <p>{bn ? "ব্যাংক, সংশ্লিষ্ট পক্ষ ও অনুমোদিত প্রতিনিধিদের জন্য নিরাপদ কেস-অ্যাক্সেস ব্যবস্থা প্রস্তুত করা হচ্ছে।" : "A secure case workspace for banks, parties and authorised representatives is being prepared."}</p>
    </section>
    <section className="section-block portal-notice">
      <div className="portal-panel">
        <span className="section-index">ACCESS CONTROLLED</span>
        <h2>{bn ? "আমন্ত্রণ ও পরিচয় যাচাই প্রয়োজন" : "Invite and identity verification required"}</h2>
        <p>{bn ? "কেস পোর্টালে কোনো public self-registration নেই। অ্যাকাউন্ট চালু হলে LLCA প্রশাসন যাচাইকৃত ব্যবহারকারীকে নিরাপদ invitation পাঠাবে।" : "There is no public self-registration. Once portal accounts are enabled, LLCA administrators will invite verified users through a controlled onboarding process."}</p>
        <p>{bn ? "এই পোর্টালে কেস নথি বা পরিচয়পত্র ইমেইলে পাঠাবেন না।" : "Do not send case files or identity documents by ordinary email."}</p>
        <a className="button" href="mailto:info@lobbyingandlaw.com">{bn ? "LLCA-এর সঙ্গে যোগাযোগ" : "Contact LLCA"} ↗</a>
      </div>
    </section>
  </div>;
}
