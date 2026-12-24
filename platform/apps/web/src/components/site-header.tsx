"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api-client";
import type { Locale } from "@/lib/locale";
import { copy } from "@/lib/locale";

type MenuLink = { href: string; label: string };

export default function SiteHeader({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const other = locale === "en" ? "bn" : "en";
  const bn = locale === "bn";
  const pathname = usePathname();
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [accountRole, setAccountRole] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const languageHref = pathname.replace(/^\/(en|bn)(?=\/|$)/, "/" + other) || "/" + other;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest<{ data: { user: { role: string } } }>("/api/v1/auth/me")
      .then(({ data }) => {
        if (!active) return;
        setAccountRole(data.user.role);
        setIsAuthenticated(true);
      })
      .catch(() => {
        if (!active) return;
        setAccountRole("");
        setIsAuthenticated(false);
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });
    return () => { active = false; };
  }, [pathname]);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    setSignOutError("");
    try {
      await apiRequest("/api/v1/auth/logout", { method: "POST", csrf: true });
      setIsAuthenticated(false);
      const loginPath = accountRole === "mediator"
        ? "/mediator/login"
        : accountRole === "partner"
          ? "/partner/login"
          : "/client/login";
      router.push("/" + locale + loginPath);
    } catch {
      setSignOutError(bn ? "সাইন আউট করা যায়নি। আবার চেষ্টা করুন।" : "Unable to sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  const groups: { title: string; links: MenuLink[] }[] = [
    {
      title: bn ? "মধ্যস্থতা" : "Mediation",
      links: [
        { href: "/adr", label: bn ? "Mediation overview" : "Overview" },
        { href: "/bank-recovery-adr", label: t.bank },
        { href: "/panels", label: "ADR Panel" },
        { href: "/fee-quote", label: bn ? "ফি ও কোটেশন" : "Fees & quotation" },
        { href: "/apply", label: bn ? "মধ্যস্থতার জন্য আবেদন" : "Apply for Mediation" },
      ],
    },
    {
      title: bn ? "ক্যাপাবিলিটিজ" : "Capabilities",
      links: [
        { href: "/adr", label: "LLCA" },
        { href: "/ll-cure", label: "LL-CURE" },
        { href: "/lobbying", label: "Lobbying" },
        { href: "/resources", label: "Law" },
      ],
    },
    {
      title: bn ? "রিসোর্স" : "Resources",
      links: [
        { href: "/insights", label: bn ? "ইনসাইটস" : "Insights" },
        { href: "/resources", label: bn ? "আইন ও ডাউনলোড" : "Legal framework & downloads" },
        { href: "/faq", label: "FAQ" },
      ],
    },
    {
      title: bn ? "আমাদের সম্পর্কে" : "About",
      links: [
        { href: "/about", label: bn ? "কোম্পানি পরিচিতি" : "Company overview" },
        { href: "/about/mission-vision-values", label: bn ? "মিশন, ভিশন ও মূলনীতি" : "Mission, Vision & Core Values" },
        { href: "/board", label: bn ? "বোর্ড" : "Board" },
        { href: "/team", label: bn ? "টিম" : "Team" },
        { href: "/organogram", label: bn ? "কোম্পানির অর্গানোগ্রাম" : "Company Organogram" },
        { href: "/partners", label: bn ? "পার্টনার" : "Partners" },
        { href: "/contact", label: bn ? "যোগাযোগ" : "Contact" },
      ],
    },
    {
      title: bn ? "আবেদন ও অংশগ্রহণ" : "Applications",
      links: [
        { href: "/partners", label: bn ? "পার্টনার হিসেবে আবেদন" : "Partner application" },
        { href: "/mediators/apply", label: bn ? "মধ্যস্থতাকারী হিসেবে আবেদন" : "Apply as a Mediator" },
        { href: "/advisors/apply", label: bn ? "উপদেষ্টা হিসেবে আবেদন" : "Apply as an Advisor" },
        { href: "/ma-capital-advisor", label: "M&A and Capital Advisor" },
        { href: "/payments", label: bn ? "ফি পেমেন্ট" : "Pay an invoice" },
      ],
    },
    {
      title: bn ? "পোর্টাল লগইন" : "Portal Login",
      links: [
        { href: "/client/login", label: bn ? "ক্লায়েন্ট লগইন" : "Client Login" },
        { href: "/mediator/login", label: bn ? "মধ্যস্থতাকারী লগইন" : "Mediator Login" },
        { href: "/partner/login", label: bn ? "পার্টনার লগইন" : "Partner Login" },
      ],
    },
  ];

  const visibleGroups = authChecked && isAuthenticated
    ? groups.filter((group) => group.title !== (bn ? "পোর্টাল লগইন" : "Portal Login"))
    : groups;

  function close() { setOpen(false); }

  return (
    <>
      <header className="site-header">
        <Link className="brand" href={"/" + locale} aria-label="Lobbying and The Law home">
          <Image className="brand-logo" src="https://lobbyingandlaw.com/images/logo.png" alt="Lobbying and The Law logo" width={54} height={54} priority />
          <span className="brand-copy">
            <strong>LOBBYING &amp; THE LAW</strong>
            <small>BANGLADESH COMPANY LIMITED</small>
          </span>
        </Link>
        <button
          type="button"
          className={"mobile-menu-trigger" + (open ? " is-open" : "")}
          aria-label={open ? (bn ? "মেনু বন্ধ করুন" : "Close menu") : (bn ? "মেনু খুলুন" : "Open menu")}
          aria-expanded={open}
          aria-controls="site-navigation-drawer"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="mobile-menu-trigger-icon" aria-hidden="true"><span /><span /><span /></span>
          <span>{bn ? "মেনু" : "Menu"}</span>
        </button>
        <div className="header-actions">
          <Link className="button button-small header-apply-button" href={"/" + locale + "/apply"}>{bn ? "মধ্যস্থতার জন্য আবেদন" : "Apply for Mediation"} ↗</Link>
          {authChecked && !isAuthenticated && <>
            <Link className="button button-outline button-small header-client-login" href={"/" + locale + "/client/login"}>{bn ? "ক্লায়েন্ট লগইন" : "Client Login"} ↗</Link>
            <details
              className="header-professional-dropdown"
              onMouseLeave={(event) => { event.currentTarget.open = false; }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  event.currentTarget.open = false;
                }
              }}
            >
              <summary className="button button-outline button-small header-professional-trigger" aria-label={bn ? "পেশাগত পোর্টাল লগইন" : "Professional portal sign in"}>
                Professional Login <span aria-hidden="true">⌄</span>
              </summary>
              <div className="header-professional-menu">
                <Link href={"/" + locale + "/mediator/login"}>{bn ? "মধ্যস্থতাকারী লগইন" : "Mediator Login"} <span aria-hidden="true">↗</span></Link>
                <Link href={"/" + locale + "/partner/login"}>{bn ? "পার্টনার লগইন" : "Partner Login"} <span aria-hidden="true">↗</span></Link>
              </div>
            </details>
          </>}
          {authChecked && isAuthenticated && <>
            <Link className="button button-outline button-small header-language-button" href={languageHref} aria-label={bn ? "Switch language to English" : "বাংলায় পরিবর্তন করুন"}>{bn ? "English" : "বাংলা"} ⇄</Link>
            <button type="button" className="button button-small header-signout-button" onClick={() => void handleSignOut()} disabled={signingOut}>
              {signingOut ? (bn ? "সাইন আউট হচ্ছে…" : "Signing out…") : (bn ? "Sign Out" : "Sign Out")}
            </button>
            {signOutError && <span className="header-signout-error" role="status">{signOutError}</span>}
          </>}
          {authChecked && !isAuthenticated && <Link className="button button-outline button-small header-language-button" href={languageHref} aria-label={bn ? "Switch language to English" : "বাংলায় পরিবর্তন করুন"}>{bn ? "English" : "বাংলা"} ⇄</Link>}
        </div>
      </header>

      <div className="site-side-menu">
        <button
          type="button"
          className={"side-menu-toggle" + (open ? " is-open" : "")}
          aria-label={open ? (bn ? "মেনু বন্ধ করুন" : "Close menu") : (bn ? "মেনু খুলুন" : "Open menu")}
          aria-expanded={open}
          aria-controls="site-navigation-drawer"
          onClick={() => setOpen((value) => !value)}
        >
          <span /><span /><span />
        </button>
        {open && <button type="button" className="side-menu-backdrop" aria-label={bn ? "মেনু বন্ধ করুন" : "Close menu"} onClick={close} />}
        <aside id="site-navigation-drawer" className={"side-menu-drawer" + (open ? " is-open" : "")} aria-hidden={!open}>
          <div className="side-menu-heading">
            <span className="section-index">{bn ? "সাইট নেভিগেশন" : "SITE NAVIGATION"}</span>
            <button type="button" onClick={close} aria-label={bn ? "বন্ধ" : "Close"}>×</button>
          </div>
          <div className="side-menu-brand">LOBBYING <span>&amp;</span> THE LAW</div>
          <nav aria-label="Site navigation">
            <Link className="side-menu-home" href={"/" + locale} onClick={close}>{t.home}</Link>
            {visibleGroups.map((group) => (
              <section className="side-menu-group" key={group.title}>
                <h2>{group.title}</h2>
                {group.links.map((item) => (
                  <Link key={item.href} href={"/" + locale + item.href} onClick={close}>{item.label}<span>↗</span></Link>
                ))}
              </section>
            ))}
          </nav>
          <div className="side-menu-bottom">
            <Link href={"/" + locale + "/portal"} onClick={close}>{bn ? "কেস পোর্টাল" : "Case portal"} ↗</Link>
            <Link href={languageHref} onClick={close}>{bn ? "English" : "বাংলা"} ⇄</Link>
          </div>
        </aside>
      </div>
    </>
  );
}
