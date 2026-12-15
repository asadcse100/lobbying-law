import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { copy } from "@/lib/locale";

export default function SiteFooter({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return <footer className="site-footer">
    <div className="footer-main">
      <div><div className="footer-brand">LOBBYING <span>&</span> THE LAW</div><p>{locale === "bn" ? "আইন, ব্যবসা ও প্রাতিষ্ঠানিক বিরোধ নিষ্পত্তিতে পেশাদার সেবা।" : "Professional services across law, business and institutional dispute resolution."}</p></div>
      <div><strong>{t.adr}</strong><Link href={`/${locale}/bank-recovery-adr`}>{t.bank}</Link><Link href={`/${locale}/adr`}>{t.adr}</Link><Link href={`/${locale}/apply`}>{t.apply}</Link></div>
      <div><strong>{t.resources}</strong><a href="https://www.bb.org.bd/mediaroom/circulars/brpd-2/nov292026brpd-2l19.pdf" target="_blank" rel="noreferrer">Bangladesh Bank circular</a><a href={`/${locale}#resources`}>{locale === "bn" ? "নীতিমালা ও ডাউনলোড" : "Rules and downloads"}</a></div>
      <div><strong>{t.contact}</strong><a href="mailto:info@lobbyingandlaw.com">info@lobbyingandlaw.com</a><a href="tel:+8809699800155">+880 9699 800 155</a></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Lobbying and The Law (Bangladesh) Company Limited</span><span>{locale === "bn" ? "গোপনীয়তা · শর্তাবলি · দায়-অস্বীকার" : "Privacy · Terms · Disclaimer"}</span></div>
  </footer>;
}
