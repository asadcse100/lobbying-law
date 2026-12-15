import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { copy } from "@/lib/locale";

export default function SiteFooter({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return <footer className="site-footer">
    <div className="footer-main">
      <div><div className="footer-brand">LOBBYING <span>&</span> THE LAW</div><p>{locale === "bn" ? "আইন, ব্যবসা ও প্রাতিষ্ঠানিক বিরোধ নিষ্পত্তিতে পেশাদার সেবা।" : "Professional services across law, business and institutional dispute resolution."}</p><p>39 West Tejturi Bazar, Farmgate<br />Dhaka-1215, Bangladesh</p></div>
      <div><strong>{t.adr}</strong><Link href={"/" + locale + "/bank-recovery-adr"}>{t.bank}</Link><Link href={"/" + locale + "/adr"}>{t.adr}</Link><Link href={"/" + locale + "/panels"}>{locale === "bn" ? "মধ্যস্থতাকারী" : "Panels & neutrals"}</Link><Link href={"/" + locale + "/apply"}>{t.apply}</Link><Link href={"/" + locale + "/fee-quote"}>{locale === "bn" ? "ফি কোটেশন" : "Fee quotation"}</Link></div>
      <div><strong>{t.resources}</strong><Link href={"/" + locale + "/resources"}>{locale === "bn" ? "আইন ও সার্কুলার" : "Legal framework"}</Link><Link href={"/" + locale + "/insights"}>{locale === "bn" ? "বিশ্লেষণ" : "Insights"}</Link><Link href={"/" + locale + "/faq"}>FAQ</Link><a href="https://www.bb.org.bd/mediaroom/circulars/brpd-2/nov292026brpd-2l19.pdf" target="_blank" rel="noreferrer">Bangladesh Bank circular ↗</a></div>
      <div><strong>{t.contact}</strong><a href="mailto:info@lobbyingandlaw.com">info@lobbyingandlaw.com</a><a href="tel:+8809699800155">+880 9699 800 155</a><a href="https://wa.me/8809699800155" target="_blank" rel="noreferrer">WhatsApp</a><Link href={"/" + locale + "/contact"}>{locale === "bn" ? "যোগাযোগ ফর্ম" : "Contact form"}</Link><Link href={"/" + locale + "/team"}>{locale === "bn" ? "বোর্ড ও টিম" : "Board & team"}</Link><Link href={"/" + locale + "/partners"}>{locale === "bn" ? "অংশীদার" : "Partners"}</Link></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Lobbying and The Law (Bangladesh) Company Limited</span><span className="legal-footer-links"><Link href={"/" + locale + "/privacy"}>{locale === "bn" ? "গোপনীয়তা" : "Privacy"}</Link><Link href={"/" + locale + "/terms"}>{locale === "bn" ? "শর্তাবলি" : "Terms"}</Link><Link href={"/" + locale + "/disclaimer"}>{locale === "bn" ? "দায়-অস্বীকার" : "Disclaimer"}</Link><Link href={"/" + locale + "/cookies"}>{locale === "bn" ? "কুকি নোটিশ" : "Cookie notice"}</Link></span></div>
  </footer>;
}
