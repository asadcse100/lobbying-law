import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/locale";
import { copy } from "@/lib/locale";

function SocialMark({ name, children }: { name: string; children: ReactNode }) {
  return <span className="footer-social-icon" role="img" aria-label={name} title={name}>{children}</span>;
}

export default function SiteFooter({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const bn = locale === "bn";
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand-column">
          <Link className="footer-brand-row" href={"/" + locale} aria-label="Lobbying and The Law home">
            <Image src="https://lobbyingandlaw.com/images/logo.png" alt="" width={60} height={60} />
            <span className="footer-brand">LOBBYING <span>&amp;</span><br />THE LAW</span>
          </Link>
          <p>{bn ? "আইন, ব্যবসা ও প্রাতিষ্ঠানিক বিরোধ নিষ্পত্তিতে পেশাদার সেবা।" : "Professional services across law, business and institutional dispute resolution."}</p>
          <address>Level-02, 60, Kazi Nazrul Islam Avenue,<br />Tejgaon, Dhaka – 1215, Bangladesh</address>
          <div className="footer-social-block">
            <strong>{bn ? "সোশ্যাল মিডিয়া" : "FOLLOW US"}</strong>
            <div className="footer-socials" aria-label={bn ? "সোশ্যাল মিডিয়া আইকন" : "Social media icons"}>
              <SocialMark name="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.4 21v-7.4h2.5l.4-2.9h-2.9V8.9c0-.8.2-1.4 1.4-1.4h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v1.8H7.4v2.9H10V21h3.4z" /></svg></SocialMark>
              <SocialMark name="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.8" r="1" /></svg></SocialMark>
              <SocialMark name="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 8.5H2.3V21h2.9V8.5zM3.75 3a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4zM21.7 13.8c0-3.8-2-5.6-4.7-5.6-2.2 0-3.2 1.2-3.8 2V8.5h-2.9V21h2.9v-6.2c0-1.6.3-3.1 2.3-3.1s2 1.8 2 3.2V21h2.9v-7.2z" /></svg></SocialMark>
              <SocialMark name="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7.1a3 3 0 0 0-2.1-2.1C19 4.5 12 4.5 12 4.5s-7 0-8.9.5A3 3 0 0 0 1 7.1 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.9a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.9 31 31 0 0 0-.5-4.9zM9.7 15.5v-7l6 3.5-6 3.5z" /></svg></SocialMark>
            </div>
          </div>
        </div>

        <div className="footer-column">
          <strong>{bn ? "আমাদের কার্যক্রম" : "PROGRAMMES"}</strong>
          <Link href={"/" + locale + "/adr"}>{t.adr}</Link>
          <Link href={"/" + locale + "/bank-recovery-adr"}>{t.bank}</Link>
          <Link href={"/" + locale + "/ll-cure"}>LL-CURE</Link>
          <Link href={"/" + locale + "/lobbying"}>{bn ? "লবিং ও জন-সম্পর্ক" : "Lobbying & public affairs"}</Link>
          <Link href={"/" + locale + "/apply"}>{t.apply}</Link>
        </div>

        <div className="footer-column">
          <strong>{bn ? "কোম্পানি" : "COMPANY"}</strong>
          <Link href={"/" + locale + "/about"}>{bn ? "আমাদের সম্পর্কে" : "About us"}</Link>
          <Link href={"/" + locale + "/board"}>{bn ? "পরিচালনা পর্ষদ" : "Board of Directors"}</Link>
          <Link href={"/" + locale + "/team"}>{bn ? "পেশাগত টিম" : "Professional team"}</Link>
          <Link href={"/" + locale + "/partners"}>{bn ? "অংশীদার" : "Partners"}</Link>
          <Link href={"/" + locale + "/contact"}>{t.contact}</Link>
        </div>

        <div className="footer-column">
          <strong>{bn ? "রিসোর্স" : "RESOURCES"}</strong>
          <Link href={"/" + locale + "/resources"}>{bn ? "আইন ও সার্কুলার" : "Legal framework"}</Link>
          <Link href={"/" + locale + "/insights"}>{bn ? "বিশ্লেষণ ও সংবাদ" : "Insights & articles"}</Link>
          <Link href={"/" + locale + "/faq"}>FAQ</Link>
          <a href="https://www.bb.org.bd/mediaroom/circulars/brpd-2/nov292026brpd-2l19.pdf" target="_blank" rel="noreferrer">Bangladesh Bank circular ↗</a>
        </div>

        <div className="footer-column">
          <strong>{t.contact.toUpperCase()}</strong>
          <a href="mailto:info@lobbyingandlaw.com">info@lobbyingandlaw.com</a>
          <a href="tel:+8809699800155">+880 9699 800 155</a>
          <a href="https://wa.me/8809699800155" target="_blank" rel="noreferrer">WhatsApp ↗</a>
          <Link href={"/" + locale + "/contact"}>{bn ? "যোগাযোগ ফর্ম" : "Contact form"}</Link>
          <span className="footer-contact-note">{bn ? "অফিস: ঢাকা, বাংলাদেশ" : "Dhaka office, Bangladesh"}</span>
          <details className="footer-professional-dropdown">
            <summary>
              <span>{bn ? "পেশাগত লগইন" : "Professional Login"}</span>
              <span className="footer-professional-chevron" aria-hidden="true">⌄</span>
            </summary>
            <div className="footer-professional-menu">
              <Link href={"/" + locale + "/mediator/login"}>{bn ? "মধ্যস্থতাকারী লগইন" : "Mediator Login"} <span aria-hidden="true">↗</span></Link>
              <Link href={"/" + locale + "/partner/login"}>{bn ? "পার্টনার লগইন" : "Partner Login"} <span aria-hidden="true">↗</span></Link>
            </div>
          </details>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Lobbying and The Law (Bangladesh) Company Limited</span>
        <span className="legal-footer-links">
          <Link href={"/" + locale + "/privacy"}>{bn ? "গোপনীয়তা" : "Privacy"}</Link>
          <Link href={"/" + locale + "/terms"}>{bn ? "শর্তাবলি" : "Terms"}</Link>
          <Link href={"/" + locale + "/disclaimer"}>{bn ? "দায়-অস্বীকার" : "Disclaimer"}</Link>
          <Link href={"/" + locale + "/cookies"}>{bn ? "কুকি নোটিশ" : "Cookie notice"}</Link>
        </span>
      </div>
    </footer>
  );
}
