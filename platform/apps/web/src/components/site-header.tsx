import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { copy } from "@/lib/locale";

export default function SiteHeader({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const other = locale === "en" ? "bn" : "en";
  return <header className="site-header">
    <Link className="brand" href={"/" + locale} aria-label="Lobbying and The Law home">
      <Image className="brand-logo" src="https://lobbyingandlaw.com/images/logo.png" alt="Lobbying and The Law logo" width={54} height={54} priority />
      <span className="brand-copy"><strong>LOBBYING & THE LAW</strong><small>BANGLADESH COMPANY LIMITED</small></span>
    </Link>
    <nav className="main-nav" aria-label="Main navigation">
      <Link href={"/" + locale}>{t.home}</Link>
      <details className="nav-dropdown"><summary>{t.adr} <span>⌄</span></summary><div className="nav-dropdown-menu"><Link href={"/" + locale + "/adr"}>{locale === "bn" ? "ADR overview" : "Overview"}</Link><Link href={"/" + locale + "/bank-recovery-adr"}>{t.bank}</Link><Link href={"/" + locale + "/panels"}>{locale === "bn" ? "প্যানেল ও নিরপেক্ষ" : "Panels & neutrals"}</Link><Link href={"/" + locale + "/fee-quote"}>{locale === "bn" ? "ফি কোটেশন" : "Fees & quotation"}</Link><Link href={"/" + locale + "/apply"}>{t.apply}</Link></div></details>
      <Link href={"/" + locale + "/ll-cure"}>LL-CURE</Link>
      <Link href={"/" + locale + "/lobbying"}>{locale === "bn" ? "লবিং" : "Lobbying"}</Link>
      <details className="nav-dropdown"><summary>{t.resources} <span>⌄</span></summary><div className="nav-dropdown-menu"><Link href={"/" + locale + "/resources"}>{locale === "bn" ? "আইন ও ডাউনলোড" : "Legal framework & downloads"}</Link><Link href={"/" + locale + "/insights"}>{locale === "bn" ? "বিশ্লেষণ ও সংবাদ" : "Insights & news"}</Link><Link href={"/" + locale + "/faq"}>FAQ</Link></div></details>
      <details className="nav-dropdown"><summary>{t.about} <span>⌄</span></summary><div className="nav-dropdown-menu"><Link href={"/" + locale + "/about"}>{locale === "bn" ? "আমাদের সম্পর্কে" : "Company overview"}</Link><Link href={"/" + locale + "/team"}>{locale === "bn" ? "বোর্ড ও টিম" : "Board & team"}</Link><Link href={"/" + locale + "/partners"}>{locale === "bn" ? "অংশীদার" : "Partners"}</Link></div></details>
      <Link href={"/" + locale + "/contact"}>{t.contact}</Link>
    </nav>
    <div className="header-actions"><Link className="locale-switch" href={"/" + other}>{locale === "en" ? "বাংলা" : "EN"}</Link><Link className="portal-link" href={"/" + locale + "/portal"}>{t.portal}</Link><Link className="button button-small" href={"/" + locale + "/apply"}>{t.apply} ↗</Link></div>
  </header>;
}
