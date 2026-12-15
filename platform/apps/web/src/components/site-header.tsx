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
      <Link href={"/" + locale}>{t.home}</Link><Link href={"/" + locale + "/adr"}>{t.adr}</Link><Link href={"/" + locale + "/panels"}>{locale === "bn" ? "মধ্যস্থতাকারী" : "Neutrals"}</Link><Link href={"/" + locale + "/bank-recovery-adr"}>{t.bank}</Link><Link href={"/" + locale + "/ll-cure"}>LL-CURE</Link><Link href={"/" + locale + "/lobbying"}>{locale === "bn" ? "লবিং" : "Lobbying"}</Link><Link href={"/" + locale + "/fee-quote"}>{locale === "bn" ? "ফি" : "Fees"}</Link>
      <a href={"/" + locale + "#programmes"}>{t.programmes}</a><Link href={"/" + locale + "/about"}>{t.about}</Link><Link href={"/" + locale + "/resources"}>{t.resources}</Link><Link href={"/" + locale + "/faq"}>FAQ</Link><Link href={"/" + locale + "/contact"}>{t.contact}</Link>
    </nav>
    <div className="header-actions"><Link className="locale-switch" href={"/" + other}>{locale === "en" ? "বাংলা" : "EN"}</Link><Link className="portal-link" href={"/" + locale + "/portal"}>{t.portal}</Link><Link className="button button-small" href={"/" + locale + "/apply"}>{t.apply} ↗</Link></div>
  </header>;
}
