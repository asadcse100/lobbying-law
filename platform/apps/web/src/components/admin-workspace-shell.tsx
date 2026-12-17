"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Section = "dashboard" | "intake" | "applications" | "payments" | "cases" | "partners" | "cms" | "users" | "settings";
const groups = [
  { name: "WORKSPACE", bn: "কর্মক্ষেত্র", items: [
    ["dashboard", "/admin/dashboard", "▦", "Dashboard", "ড্যাশবোর্ড", "dashboard.view"],
    ["intake", "/admin/intake", "☷", "Intake queues", "ইনটেক কিউ", "intake.view"],
    ["applications", "/admin/applications", "✧", "Professional applications", "পেশাগত আবেদন", "intake.view"],
    ["payments", "/admin/payments", "৳", "Payments & invoices", "পেমেন্ট ও ইনভয়েস", "finance.view"],
    ["cases", "/admin/cases", "▤", "Case management", "কেস ম্যানেজমেন্ট", "cases.manage"],
    ["partners", "/admin/partners", "◇", "Partners", "পার্টনার", "partners.view"],
  ] },
  { name: "WEBSITE", bn: "ওয়েবসাইট", items: [
    ["cms", "/admin/cms", "▧", "CMS & content", "CMS ও কনটেন্ট", "cms.content.manage"],
  ] },
  { name: "ADMINISTRATION", bn: "প্রশাসন", items: [
    ["users", "/admin/users", "♙", "Users & roles", "ইউজার ও রোল", "users.view"],
    ["settings", "/admin/settings", "⚙", "Settings", "সেটিংস", "settings.general.manage"],
  ] },
] as const;
const submenus: Partial<Record<Section, { href: string; en: string; bn: string; permission: string }[]>> = {
  intake: [
    { href: "/admin/intake", en: "Mediation requests & fee quotes", bn: "মধ্যস্থতা ও ফি অনুরোধ", permission: "intake.view" },
    { href: "/admin/applications", en: "Professional applications", bn: "পেশাগত আবেদন", permission: "intake.view" },
  ],
  payments: [
    { href: "/admin/payments", en: "Invoices & transactions", bn: "ইনভয়েস ও লেনদেন", permission: "finance.view" },
  ],
  cms: [
    { href: "/admin/cms?type=page#cms-content-library", en: "Pages", bn: "পেজ", permission: "cms.pages.manage" },
    { href: "/admin/cms?type=insight#cms-content-library", en: "Insights & articles", bn: "ইনসাইট ও আর্টিকেল", permission: "cms.content.manage" },
    { href: "/admin/cms?type=panel_member#cms-content-library", en: "Conciliation Panel", bn: "Conciliation Panel", permission: "cms.content.manage" },
    { href: "/admin/cms?type=specialist_capability#cms-content-library", en: "Specialist Capabilities", bn: "বিশেষায়িত সক্ষমতা", permission: "cms.content.manage" },
    { href: "/admin/cms?type=board_member#cms-content-library", en: "Board profiles", bn: "বোর্ড প্রোফাইল", permission: "cms.content.manage" },
    { href: "/admin/cms?type=team_member#cms-content-library", en: "Team profiles", bn: "টিম প্রোফাইল", permission: "cms.content.manage" },
    { href: "/admin/cms?type=mission_value#cms-content-library", en: "Mission & Values", bn: "মিশন ও মূলনীতি", permission: "cms.content.manage" },
  ],
  settings: [
    { href: "/admin/settings#settings-general", en: "General", bn: "সাধারণ", permission: "settings.general.manage" },
    { href: "/admin/settings#settings-contact", en: "Contact & office", bn: "যোগাযোগ ও অফিস", permission: "settings.general.manage" },
    { href: "/admin/settings#settings-branding", en: "Branding", bn: "ব্র্যান্ডিং", permission: "settings.general.manage" },
    { href: "/admin/settings#settings-seo", en: "SEO", bn: "SEO", permission: "settings.general.manage" },
    { href: "/admin/settings#settings-integrations", en: "Integrations", bn: "ইন্টিগ্রেশন", permission: "settings.integrations.manage" },
    { href: "/admin/settings#settings-payment-gateways", en: "Payment Gateways", bn: "পেমেন্ট গেটওয়ে", permission: "settings.integrations.manage" },
  ],
};
const titles: Record<Section, [string, string]> = {
  dashboard: ["Administration dashboard", "প্রশাসনিক ড্যাশবোর্ড"],
  intake: ["Intake management", "ইনটেক ব্যবস্থাপনা"],
  applications: ["Professional applications", "পেশাগত আবেদন"],
  payments: ["Payments & invoices", "পেমেন্ট ও ইনভয়েস"],
  cases: ["Case management", "কেস ব্যবস্থাপনা"],
  partners: ["Partner management", "পার্টনার ব্যবস্থাপনা"],
  cms: ["Website CMS", "ওয়েবসাইট CMS"],
  users: ["User & role management", "ইউজার ও রোল ব্যবস্থাপনা"],
  settings: ["Platform settings", "প্ল্যাটফর্ম সেটিংস"],
};

export default function AdminWorkspaceShell({ locale, active, children }: { locale: Locale; active: Section; children: ReactNode }) {
  const router = useRouter(); const bn = locale === "bn"; const other = bn ? "en" : "bn";
  const [user, setUser] = useState<{ name: string; role: string; permissions: string[] } | null>(null);
  useEffect(() => {
    let live = true;
    apiRequest<{ data: { user: { name: string; role: string; permissions: string[] } } }>("/api/v1/auth/me")
      .then((r) => { if (live) setUser(r.data.user); })
      .catch(() => router.replace("/" + locale + "/admin/login"));
    return () => { live = false; };
  }, [locale, router]);
  const allowed = useMemo(() => new Set(user?.permissions ?? []), [user]);
  async function logout() { try { await apiRequest("/api/v1/auth/logout", { method: "POST", csrf: true }); } finally { router.replace("/" + locale + "/admin/login"); } }

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <Link className="admin-brand" href={"/" + locale + "/admin/dashboard"}><span className="admin-brand-mark">LL</span><span className="admin-brand-copy"><strong>LOBBYING &amp; THE LAW</strong><small>STAFF ADMINISTRATION</small></span></Link>
      <nav className="admin-nav-groups">{groups.map((group) => {
        const visible = group.items.filter((item) => allowed.has(item[5]));
        if (!visible.length) return null;
        return <section key={group.name} className="admin-nav-group"><div className="admin-sidebar-label">{bn ? group.bn : group.name}</div><div className="admin-nav">
          {visible.map((item) => <div key={item[0]} className="admin-nav-entry">
            <Link href={"/" + locale + item[1]} className={"admin-nav-link" + (active === item[0] ? " active" : "")} aria-current={active === item[0] ? "page" : undefined}><span className="admin-nav-icon">{item[2]}</span><span>{bn ? item[4] : item[3]}</span></Link>
            {active === item[0] && submenus[item[0]] && <div className="admin-nav-subitems">{submenus[item[0]]!.filter((link) => allowed.has(link.permission)).map((link) => <Link key={link.href} href={"/" + locale + link.href}>{bn ? link.bn : link.en}</Link>)}</div>}
          </div>)}
        </div></section>;
      })}</nav>
      <div className="admin-sidebar-spacer" /><div className="admin-sidebar-note"><strong>{bn ? "নিরাপদ কর্মক্ষেত্র" : "Secure workspace"}</strong><span>{bn ? "মেনু permission অনুযায়ী দেখানো হয়।" : "Navigation follows assigned permissions."}</span></div>
      <Link className="admin-sidebar-public" href={"/" + locale}><span>{bn ? "Public website-এ ফিরুন" : "Visit public website"}</span><span>↗</span></Link>
    </aside>
    <div className="admin-main">
      <header className="admin-topbar"><div className="admin-topbar-context"><span>LLCA / STAFF ADMINISTRATION</span><strong>{bn ? titles[active][1] : titles[active][0]}</strong>{user && <small className="admin-user-context">{user.name} · {user.role.replaceAll("_", " ")}</small>}</div>
        <div className="admin-topbar-actions"><span className="admin-secure-chip"><i /> {bn ? "নিরাপদ সেশন" : "Secure session"}</span><Link className="admin-language-link" href={"/" + other + "/admin/" + active}>{bn ? "EN" : "বাংলা"}</Link><button className="admin-signout" type="button" onClick={() => void logout()}>{bn ? "লগআউট" : "Sign out"}</button></div>
      </header>
      <main className="admin-content">{children}</main>
      <footer className="admin-footer">Lobbying and The Law · {bn ? "অনুমোদিত কর্মীদের জন্য সংরক্ষিত" : "Restricted staff workspace"}</footer>
    </div>
  </div>;
}
