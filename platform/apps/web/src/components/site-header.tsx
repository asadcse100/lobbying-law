"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/locale";
import { copy } from "@/lib/locale";

export default function SiteHeader({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const other = locale === "en" ? "bn" : "en";
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function closeNavigation() {
    setOpenDropdown(null);
    setMobileOpen(false);
  }

  function toggleDropdown(key: string) {
    setOpenDropdown((current) => current === key ? null : key);
  }

  return (
    <header ref={headerRef} className="site-header">
      <Link className="brand" href={"/" + locale} aria-label="Lobbying and The Law home" onClick={closeNavigation}>
        <Image className="brand-logo" src="https://lobbyingandlaw.com/images/logo.png" alt="Lobbying and The Law logo" width={54} height={54} priority />
        <span className="brand-copy">
          <strong>LOBBYING &amp; THE LAW</strong>
          <small>BANGLADESH COMPANY LIMITED</small>
        </span>
      </Link>

      <button type="button" className="mobile-nav-toggle" aria-label={mobileOpen ? (locale === "bn" ? "মেনু বন্ধ করুন" : "Close navigation") : (locale === "bn" ? "মেনু খুলুন" : "Open navigation")} aria-expanded={mobileOpen} onClick={() => { setMobileOpen((current) => !current); setOpenDropdown(null); }}>
        <span /><span /><span />
      </button>

      <nav className={"main-nav" + (mobileOpen ? " is-open" : "")} aria-label="Main navigation">
        <Link href={"/" + locale} onClick={closeNavigation}>{t.home}</Link>

        <div className={"nav-dropdown" + (openDropdown === "adr" ? " is-open" : "")}>
          <button type="button" className="nav-dropdown-trigger" aria-expanded={openDropdown === "adr"} aria-controls="nav-menu-adr" onClick={() => toggleDropdown("adr")}>{t.adr}<span aria-hidden="true">⌄</span></button>
          {openDropdown === "adr" && <div className="nav-dropdown-menu" id="nav-menu-adr">
            <Link href={"/" + locale + "/adr"} onClick={closeNavigation}>{locale === "bn" ? "ADR overview" : "Overview"}</Link>
            <Link href={"/" + locale + "/bank-recovery-adr"} onClick={closeNavigation}>{t.bank}</Link>
            <Link href={"/" + locale + "/panels"} onClick={closeNavigation}>{locale === "bn" ? "প্যানেল ও নিরপেক্ষ" : "Panels & neutrals"}</Link>
            <Link href={"/" + locale + "/fee-quote"} onClick={closeNavigation}>{locale === "bn" ? "ফি কোটেশন" : "Fees & quotation"}</Link>
            <Link href={"/" + locale + "/apply"} onClick={closeNavigation}>{t.apply}</Link>
          </div>}
        </div>

        <Link href={"/" + locale + "/ll-cure"} onClick={closeNavigation}>LL-CURE</Link>
        <Link href={"/" + locale + "/lobbying"} onClick={closeNavigation}>{locale === "bn" ? "লবিং" : "Lobbying"}</Link>

        <div className={"nav-dropdown" + (openDropdown === "resources" ? " is-open" : "")}>
          <button type="button" className="nav-dropdown-trigger" aria-expanded={openDropdown === "resources"} aria-controls="nav-menu-resources" onClick={() => toggleDropdown("resources")}>{t.resources}<span aria-hidden="true">⌄</span></button>
          {openDropdown === "resources" && <div className="nav-dropdown-menu" id="nav-menu-resources">
            <Link href={"/" + locale + "/resources"} onClick={closeNavigation}>{locale === "bn" ? "আইন ও ডাউনলোড" : "Legal framework & downloads"}</Link>
            <Link href={"/" + locale + "/insights"} onClick={closeNavigation}>{locale === "bn" ? "বিশ্লেষণ ও সংবাদ" : "Insights & news"}</Link>
            <Link href={"/" + locale + "/faq"} onClick={closeNavigation}>FAQ</Link>
          </div>}
        </div>

        <div className={"nav-dropdown" + (openDropdown === "about" ? " is-open" : "")}>
          <button type="button" className="nav-dropdown-trigger" aria-expanded={openDropdown === "about"} aria-controls="nav-menu-about" onClick={() => toggleDropdown("about")}>{t.about}<span aria-hidden="true">⌄</span></button>
          {openDropdown === "about" && <div className="nav-dropdown-menu" id="nav-menu-about">
            <Link href={"/" + locale + "/about"} onClick={closeNavigation}>{locale === "bn" ? "আমাদের সম্পর্কে" : "Company overview"}</Link>
            <Link href={"/" + locale + "/team"} onClick={closeNavigation}>{locale === "bn" ? "বোর্ড ও টিম" : "Board & team"}</Link>
            <Link href={"/" + locale + "/partners"} onClick={closeNavigation}>{locale === "bn" ? "অংশীদার" : "Partners"}</Link>
          </div>}
        </div>

        <Link href={"/" + locale + "/contact"} onClick={closeNavigation}>{t.contact}</Link>
      </nav>

      <div className="header-actions">
        <Link className="locale-switch" href={"/" + other} onClick={closeNavigation}>{locale === "en" ? "বাংলা" : "EN"}</Link>
        <Link className="portal-link" href={"/" + locale + "/portal"} onClick={closeNavigation}>{t.portal}</Link>
        <Link className="button button-small" href={"/" + locale + "/apply"} onClick={closeNavigation}>{t.apply} ↗</Link>
      </div>
    </header>
  );
}
