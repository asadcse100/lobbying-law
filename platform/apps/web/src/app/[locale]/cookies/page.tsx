import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import ManagedLegalPage from "@/components/managed-legal-page";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function CookiesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <ManagedLegalPage locale={locale} type="cookie_notice" fallback={<div className="inner-page legal-notice-page">
    <section className="inner-hero"><span className="section-index">LEGAL / COOKIES</span><h1>{bn ? "কুকি নোটিশ" : "Cookie notice"}</h1><p>{bn ? "সাইটের cookie categories, consent management এবং third-party scripts-এর তালিকা production release-এর আগে যাচাই করতে হবে।" : "Cookie categories, consent management and the inventory of third-party scripts must be verified before production release."}</p></section>
    <section className="section-block legal-draft"><div className="draft-label">{bn ? "পর্যালোচনাধীন খসড়া" : "DRAFT — REQUIRES TECHNICAL AND LEGAL REVIEW"}</div><h2>{bn ? "কুকি ও session technology" : "Cookies and session technologies"}</h2><p>{bn ? "Authentication ও নিরাপদ session চালু হলে প্রয়োজনীয় cookie ব্যবহার হতে পারে। কোন cookie কোন উদ্দেশ্যে, কতদিন এবং কোন domain-এ রাখা হয় তা production configuration যাচাই করে প্রকাশ করতে হবে।" : "Essential cookies may be used when authentication and secure sessions are enabled. The final notice must identify each cookie, its purpose, duration and domain based on the production configuration."}</p><h2>{bn ? "Analytics ও marketing" : "Analytics and marketing"}</h2><p>{bn ? "কোনো analytics বা marketing script যুক্ত হলে তার vendor, data flow এবং consent requirement যাচাই করে এই নোটিশ ও preference controls হালনাগাদ করতে হবে।" : "If analytics or marketing scripts are introduced, their vendors, data flows and consent requirements must be reviewed and this notice and preference controls updated."}</p></section>
  </div>} />;
}
