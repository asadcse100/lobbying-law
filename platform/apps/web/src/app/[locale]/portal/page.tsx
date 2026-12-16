import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PortalWorkspace from "@/components/portal-workspace";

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
      <PortalWorkspace locale={locale} />
    </section>
  </div>;
}

/* Heritage image, subtle animation, admin modules and separate portal workspaces */
.home-hero-visual{position:relative;width:100%;max-width:570px;height:min(68vw,640px);min-height:440px;margin-inline:auto;overflow:hidden;border:1px solid rgba(92,70,43,.42);padding:9px;background:rgba(255,249,237,.55);box-shadow:0 24px 65px rgba(48,35,22,.22);animation:heritageReveal .9s cubic-bezier(.2,.7,.25,1) both}
.home-hero-visual:before{content:"";position:absolute;inset:15px;z-index:2;border:1px solid rgba(247,235,213,.74);pointer-events:none}
.home-hero-visual img{display:block;width:100%;height:100%;object-fit:cover;object-position:center 47%;transform:scale(1.015);animation:heritageDrift 18s ease-in-out infinite alternate}
.home-hero-seal{position:absolute;z-index:3;top:9%;left:-12px;width:86px;height:86px;border:1px solid rgba(116,88,49,.62);border-radius:50%;display:grid;place-content:center;text-align:center;background:rgba(237,220,184,.93);color:#5c4b32;font:italic 22px Georgia,serif;box-shadow:0 4px 12px rgba(42,29,16,.12)}
.home-hero-seal small{display:block;margin-top:5px;font:700 7px var(--sans);letter-spacing:.18em}
.home-hero-caption{position:absolute;z-index:3;left:10px;right:10px;bottom:10px;min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px 17px;background:rgba(31,24,18,.78);color:#f6ead1}
.home-hero-caption span{font:700 10px var(--sans);letter-spacing:.15em}.home-hero-caption strong{font:700 9px var(--sans);letter-spacing:.12em;text-align:right}
@keyframes heritageReveal{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:translateY(0)}}
@keyframes heritageDrift{from{transform:scale(1.015)}to{transform:scale(1.075)}}
.site-shell:not(:has(.admin-shell)):not(:has(.admin-auth-shell)){background-image:linear-gradient(180deg,rgba(250,245,235,.48),rgba(250,245,235,.60)),url('/images/vintage-paper-background.svg');background-position:center top;background-repeat:repeat-y;background-size:100% auto;background-attachment:fixed}
.admin-nav-groups{display:grid;gap:18px}.admin-nav-group{display:grid;gap:4px}
.admin-user-context{font-size:10px;color:#8996a5}
.admin-signout{border:1px solid #dce3eb;border-radius:8px;padding:8px 12px;color:#42576c;background:#fff;font:600 11px var(--sans);cursor:pointer}
.admin-management-page{display:grid;gap:22px}
.admin-management-card{overflow:hidden;background:#fff;border:1px solid #e3e9f0;border-radius:14px;box-shadow:0 6px 20px rgba(27,44,65,.045)}
.admin-management-heading{padding:20px 22px;border-bottom:1px solid #edf0f4}
.admin-management-heading h3{margin:0;color:#20354d;font:700 17px var(--sans)}
.admin-management-heading p{margin:6px 0 0;color:#718095;font-size:12px;line-height:1.7}
.admin-management-heading-row{display:flex;align-items:center;justify-content:space-between;gap:16px}
.admin-management-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px;padding:21px 22px}
.admin-management-form label{display:grid;gap:7px;color:#354b63;font-size:12px;font-weight:600}
.admin-management-form input,.admin-management-form select,.admin-management-form textarea,.admin-management-filters input,.admin-management-filters select{width:100%;min-height:43px;padding:10px 12px;border:1px solid #dce3eb;border-radius:8px;background:#fff;color:#27384d;font:400 13px var(--sans)}
.admin-management-form textarea{resize:vertical;line-height:1.7}
.admin-management-actions{display:flex;flex-wrap:wrap;gap:10px;padding:0 22px 20px}
.admin-management-filters{display:grid;grid-template-columns:minmax(0,1fr) 220px auto;gap:10px;padding:15px 20px;border-bottom:1px solid #edf0f4}
.admin-management-table-wrap{overflow-x:auto}.admin-management-table{width:100%;border-collapse:collapse;min-width:720px}
.admin-management-table th,.admin-management-table td{padding:13px 16px;border-bottom:1px solid #edf0f4;text-align:left;color:#53667b;font-size:12px;vertical-align:middle}
.admin-management-table th{background:#f8fafc;color:#718196;font-size:10px;letter-spacing:.08em;text-transform:uppercase}
.admin-management-table td strong{display:block;color:#243850;font-size:12px}.admin-management-table td small{display:block;margin-top:4px;color:#8794a4;font-size:10px}
.admin-management-table select{max-width:200px;min-height:34px;padding:6px 8px;border:1px solid #dce3eb;border-radius:7px;background:#fff;font:400 11px var(--sans)}
.admin-management-actions-inline{display:flex;gap:7px;flex-wrap:wrap}
.admin-state-good,.admin-state-warn,.admin-state-muted{display:inline-flex;padding:5px 8px;border-radius:999px;font-size:10px;font-weight:700}
.admin-state-good{background:#eaf6ef;color:#28704b}.admin-state-warn{background:#fbf2df;color:#986b27}.admin-state-muted{background:#eef1f4;color:#687789}
.admin-management-note{margin:0;padding:14px 20px;background:#f8fafc;color:#6d7d8e;font-size:11px;line-height:1.7;border-top:1px solid #edf0f4}
.admin-settings-group+.admin-settings-group{border-top:1px solid #edf0f4}
.partner-workspace{max-width:1320px;margin:0 auto;padding:clamp(20px,4vw,48px);background:#f5f6f8;min-height:100vh;color:#20344b}
.partner-workspace-header{display:flex;align-items:flex-start;justify-content:space-between;gap:25px;margin-bottom:28px}
.partner-workspace-header h1{margin:10px 0;font:700 clamp(30px,3vw,42px)/1.15 var(--sans);color:#1c3048}
.partner-workspace-header p{max-width:700px;color:#68788b;font-size:14px;line-height:1.8}
.partner-workspace-grid,.client-vault-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.partner-assignment-card,.partner-document{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:17px 20px;border-bottom:1px solid #edf0f4}
.partner-assignment-card h4{margin:7px 0;color:#20374f;font-size:15px}
.partner-assignment-card p,.partner-assignment-card small{color:#758497;font-size:11px}
.partner-case-detail{padding:20px}.partner-case-detail h3{color:#243a52}
.partner-document strong{display:block;color:#344960;font-size:12px}.partner-document small{display:block;margin-top:5px;color:#8794a2;font-size:10px}
.client-vault-form .wide{grid-column:1/-1}
@media(max-width:760px){.partner-workspace-header{flex-direction:column}.partner-workspace-grid,.client-vault-grid,.admin-management-form{grid-template-columns:1fr}.client-vault-form .wide{grid-column:auto}.admin-management-filters{grid-template-columns:1fr}.admin-management-heading-row{align-items:flex-start;flex-direction:column}.home-hero-visual{height:520px;min-height:0;max-width:520px}}
@media(prefers-reduced-motion:reduce){.home-hero-visual,.home-hero-visual img{animation:none;transform:none}}
