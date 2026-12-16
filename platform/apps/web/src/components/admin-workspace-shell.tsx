import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/locale";

type AdminSection = "dashboard" | "intake" | "cases";

export default function AdminWorkspaceShell({
  locale,
  active,
  children,
}: {
  locale: Locale;
  active: AdminSection;
  children: ReactNode;
}) {
  const bn = locale === "bn";
  const other = bn ? "en" : "bn";
  const links: Array<{ key: AdminSection; href: string; icon: string; label: string }> = [
    { key: "dashboard", href: "/" + locale + "/admin/dashboard", icon: "▦", label: bn ? "ড্যাশবোর্ড" : "Dashboard" },
    { key: "intake", href: "/" + locale + "/admin/intake", icon: "☷", label: bn ? "ইনটেক কিউ" : "Intake queues" },
    { key: "cases", href: "/" + locale + "/admin/cases", icon: "▤", label: bn ? "কেস ম্যানেজমেন্ট" : "Case management" },
  ];
  const titles: Record<AdminSection, string> = {
    dashboard: bn ? "প্রশাসনিক ড্যাশবোর্ড" : "Administration dashboard",
    intake: bn ? "ইনটেক ব্যবস্থাপনা" : "Intake management",
    cases: bn ? "কেস ব্যবস্থাপনা" : "Case management",
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" href={"/" + locale + "/admin/dashboard"}>
          <span className="admin-brand-mark" aria-hidden="true">LL</span>
          <span className="admin-brand-copy">
            <strong>LLCA</strong>
            <small>SECURE ADMINISTRATION</small>
          </span>
        </Link>

        <div className="admin-sidebar-label">{bn ? "কর্মক্ষেত্র" : "WORKSPACE"}</div>
        <nav className="admin-nav" aria-label={bn ? "প্রশাসনিক নেভিগেশন" : "Administration navigation"}>
          {links.map((item) => (
            <Link
              key={item.key}
              className={"admin-nav-link" + (active === item.key ? " active" : "")}
              href={item.href}
              aria-current={active === item.key ? "page" : undefined}
            >
              <span className="admin-nav-icon" aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-spacer" />
        <div className="admin-sidebar-note">
          <strong>{bn ? "নিরাপদ কর্মক্ষেত্র" : "Secure workspace"}</strong>
          <span>{bn ? "কেস ও নথিতে প্রবেশাধিকার ভূমিকা-নির্ভর এবং অডিট করা হয়।" : "Case and document access is role-restricted and audited."}</span>
        </div>
        <Link className="admin-sidebar-public" href={"/" + locale}>
          <span>{bn ? "Public website-এ ফিরুন" : "Visit public website"}</span>
          <span aria-hidden="true">↗</span>
        </Link>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-context">
            <span>LLCA / STAFF ADMINISTRATION</span>
            <strong>{titles[active]}</strong>
          </div>
          <div className="admin-topbar-actions">
            <span className="admin-secure-chip"><i />{bn ? "নিরাপদ সেশন" : "Secure session"}</span>
            <Link className="admin-language-link" href={"/" + other + "/admin/" + active}>
              {bn ? "EN" : "বাংলা"}
            </Link>
            <Link className="admin-public-link" href={"/" + locale}>
              {bn ? "ওয়েবসাইট" : "Website"} ↗
            </Link>
          </div>
        </header>
        <main className="admin-content">{children}</main>
        <footer className="admin-footer">
          {bn
            ? "Lobbying and The Law · অনুমোদিত কর্মীদের জন্য সংরক্ষিত প্রশাসনিক ব্যবস্থা"
            : "Lobbying and The Law · Restricted administrative workspace for authorised personnel"}
        </footer>
      </div>
    </div>
  );
}
