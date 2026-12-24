"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Section = "dashboard" | "intake" | "applications" | "payments" | "cases" | "partners" | "files" | "cms" | "users" | "settings" | "profile" | "security" | "communications" | "ai";
type AdminTheme = "light" | "dark";
const ADMIN_THEME_EVENT = "llca-admin-theme-change";

function subscribeToAdminTheme(onChange: () => void) {
  window.addEventListener(ADMIN_THEME_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(ADMIN_THEME_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getAdminThemeSnapshot(): AdminTheme {
  try {
    return window.localStorage.getItem("llca-admin-theme") === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function getAdminThemeServerSnapshot(): AdminTheme {
  return "light";
}
type NavGroupName = "WORKSPACE" | "WEBSITE" | "ADMINISTRATION";

const groups = [
  { name: "WORKSPACE", bn: "কর্মক্ষেত্র", items: [
    ["dashboard", "/admin/dashboard", "▦", "Dashboard", "ড্যাশবোর্ড", "dashboard.view"],
    ["intake", "/admin/intake", "☷", "Intake queues", "ইনটেক কিউ", "intake.view"],
    ["applications", "/admin/applications", "✧", "Professional applications", "পেশাগত আবেদন", "intake.view"],
    ["payments", "/admin/payments", "৳", "Payments & invoices", "পেমেন্ট ও ইনভয়েস", "finance.view"],
    ["cases", "/admin/cases", "▤", "Case management", "কেস ম্যানেজমেন্ট", "cases.manage"],
    ["partners", "/admin/partners", "◇", "Partners", "পার্টনার", "partners.view"],
    ["files", "/admin/files", "▧", "File Manager", "ফাইল ম্যানেজার", "files.view"],
  ] },
  { name: "WEBSITE", bn: "ওয়েবসাইট", items: [
    ["cms", "/admin/cms", "▧", "CMS & content", "CMS ও কনটেন্ট", "cms.content.manage"],
  ] },
  { name: "ADMINISTRATION", bn: "প্রশাসন", items: [
    ["users", "/admin/users", "♙", "Users & roles", "ইউজার ও রোল", "users.view"],
    ["settings", "/admin/settings", "⚙", "Settings", "সেটিংস", "settings.general.manage"],
    ["communications", "/admin/communications", "✉", "Communications", "যোগাযোগ", "communications.manage"],
    ["ai", "/admin/ai", "✦", "AI Management", "AI ব্যবস্থাপনা", "ai.manage"],
  ] },
] as const;

const submenus: Partial<Record<Section, { href: string; en: string; bn: string; permission: string }[]>> = {
  cases: [
    { href: "/admin/cases#case-register", en: "Case Register", bn: "কেস রেজিস্টার", permission: "cases.view" },
    { href: "/admin/cases#case-file", en: "File a Case", bn: "নতুন কেস ফাইল", permission: "cases.file" },
    { href: "/admin/cases#case-organisations", en: "Organisation Register", bn: "প্রতিষ্ঠান রেজিস্টার", permission: "cases.manage" },
    { href: "/admin/cases#case-parties", en: "Parties & Consent", bn: "পক্ষসমূহ ও সম্মতি", permission: "cases.view" },
    { href: "/admin/cases#case-invitations", en: "Invitations & Access", bn: "আমন্ত্রণ ও প্রবেশাধিকার", permission: "cases.manage" },
    { href: "/admin/cases#case-registration", en: "Registration", bn: "কেস নিবন্ধন", permission: "cases.manage" },
    { href: "/admin/cases#case-invitations", en: "Mediator Invitations", bn: "মধ্যস্থতাকারী আমন্ত্রণ", permission: "mediators.manage" },
    { href: "/admin/cases#case-mediators", en: "Mediator Appointment", bn: "মধ্যস্থতাকারী নিয়োগ", permission: "mediators.manage" },
    { href: "/admin/cases#case-commencement", en: "Commence Mediation", bn: "মধ্যস্থতা শুরু", permission: "cases.manage" },
    { href: "/admin/cases#case-hearings", en: "Hearings & Sessions", bn: "শুনানি ও সেশন", permission: "calendar.manage" },
    { href: "/admin/cases#case-documents", en: "Documents & Audit", bn: "নথি ও অডিট", permission: "cases.documents.manage" },
    { href: "/admin/cases#case-closure", en: "Outcome & Closure", bn: "ফলাফল ও সমাপ্তি", permission: "cases.manage" },
  ],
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
    { href: "/admin/cms?type=organogram#cms-content-library", en: "Company Organogram", bn: "কোম্পানির অর্গানোগ্রাম", permission: "cms.content.manage" },
    { href: "/admin/cms?type=mission_value#cms-content-library", en: "Mission & Values", bn: "মিশন ও মূলনীতি", permission: "cms.content.manage" },
    { href: "/admin/cms?type=privacy_policy#cms-content-library", en: "Privacy Policy", bn: "Privacy Policy", permission: "cms.pages.manage" },
    { href: "/admin/cms?type=terms_of_use#cms-content-library", en: "Terms of Use", bn: "ব্যবহারের শর্ত", permission: "cms.pages.manage" },
    { href: "/admin/cms?type=disclaimer#cms-content-library", en: "Disclaimer", bn: "দায়-অস্বীকার", permission: "cms.pages.manage" },
    { href: "/admin/cms?type=cookie_notice#cms-content-library", en: "Cookie Notice", bn: "কুকি নোটিশ", permission: "cms.pages.manage" },
  ],
  settings: [
    { href: "/admin/settings#settings-general", en: "General", bn: "সাধারণ", permission: "settings.general.manage" },
    { href: "/admin/settings#settings-contact", en: "Contact & office", bn: "যোগাযোগ ও অফিস", permission: "settings.general.manage" },
    { href: "/admin/settings#settings-branding", en: "Branding", bn: "ব্র্যান্ডিং", permission: "settings.general.manage" },
    { href: "/admin/settings#settings-seo", en: "SEO", bn: "SEO", permission: "settings.general.manage" },
    { href: "/admin/settings#settings-mediation-documents", en: "Mediation Documents", bn: "মধ্যস্থতার ডকুমেন্ট", permission: "settings.general.manage" },
    { href: "/admin/settings#settings-integrations", en: "Integrations", bn: "ইন্টিগ্রেশন", permission: "settings.integrations.manage" },
    { href: "/admin/settings#settings-payment-gateways", en: "Payment Gateways", bn: "পেমেন্ট গেটওয়ে", permission: "settings.integrations.manage" },
  ],
};

const titles: Record<Section, [string, string]> = {
  dashboard: ["Administration dashboard", "প্রশাসনিক ড্যাশবোর্ড"],
  intake: ["Intake management", "ইনটেক ব্যবস্থাপনা"],
  applications: ["Professional applications", "পেশাগত আবেদন"],
  payments: ["Payments & invoices", "পেমেন্ট ও ইনভয়েস"],
  cases: ["Case management", "কেস ম্যানেজমেন্ট"],
  partners: ["Partner management", "পার্টনার ব্যবস্থাপনা"],
  files: ["Central file manager", "কেন্দ্রীয় ফাইল ম্যানেজার"],
  cms: ["Website CMS", "ওয়েবসাইট CMS"],
  users: ["User & role management", "ইউজার ও রোল ব্যবস্থাপনা"],
  settings: ["Platform settings", "প্ল্যাটফর্ম সেটিংস"],
  profile: ["Profile & settings", "প্রোফাইল ও সেটিংস"],
  security: ["Security & MFA", "নিরাপত্তা ও MFA"],
  communications: ["Email & SMS communications", "Email ও SMS যোগাযোগ"],
  ai: ["AI Management", "AI ব্যবস্থাপনা"],
};

export default function AdminWorkspaceShell({ locale, active, children }: { locale: Locale; active: Section; children: ReactNode }) {
  const router = useRouter();
  const bn = locale === "bn";
  const other = bn ? "en" : "bn";
  const [user, setUser] = useState<{ name: string; email?: string; role: string; permissions: string[] } | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<NavGroupName, boolean>>({
    WORKSPACE: true, WEBSITE: true, ADMINISTRATION: true,
  });
  const [openMenus, setOpenMenus] = useState<Set<Section>>(() => new Set(submenus[active] ? [active] : []));
  const [profileOpen, setProfileOpen] = useState(false);
  const theme = useSyncExternalStore(subscribeToAdminTheme, getAdminThemeSnapshot, getAdminThemeServerSnapshot);

  useEffect(() => {
    let live = true;
    apiRequest<{ data: { user: { name: string; email?: string; role: string; permissions: string[] } } }>("/api/v1/auth/me")
      .then((r) => { if (live) setUser(r.data.user); })
      .catch(() => router.replace("/" + locale + "/admin/login"));
    return () => { live = false; };
  }, [locale, router]);

  function toggleTheme() {
    const nextTheme: AdminTheme = theme === "light" ? "dark" : "light";
    try {
      window.localStorage.setItem("llca-admin-theme", nextTheme);
    } catch {
      // Theme still changes for the current render if storage is unavailable.
    }
    window.dispatchEvent(new Event(ADMIN_THEME_EVENT));
  }

  const allowed = useMemo(() => new Set(user?.permissions ?? []), [user]);

  async function logout() {
    try {
      await apiRequest("/api/v1/auth/logout", { method: "POST", csrf: true });
    } finally {
      router.replace("/" + locale + "/admin/login");
    }
  }

  function toggleGroup(name: NavGroupName) {
    setExpandedGroups((current) => ({ ...current, [name]: !current[name] }));
  }

  function toggleMenu(section: Section) {
    setOpenMenus((current) => {
      const next = new Set(current);
      if (next.has(section)) next.delete(section);
      else next.add(section);
      return next;
    });
  }

  useEffect(() => {
    if (!submenus[active]) return;
    setOpenMenus((current) => {
      if (current.has(active)) return current;
      const next = new Set(current);
      next.add(active);
      return next;
    });
  }, [active]);

  return <div className={"admin-shell " + (theme === "dark" ? "admin-theme-dark" : "admin-theme-light")}>
    <aside className={"admin-sidebar" + (sidebarCollapsed ? " is-collapsed" : "")}>
      <div className="admin-brand-row">
        <Link className="admin-brand" href={"/" + locale + "/admin/dashboard"} aria-label="Lobbying and The Law dashboard">
          <Image className="admin-brand-image" src="/images/logo.png" alt="Lobbying and The Law" width={96} height={96} priority />
          <span className="admin-brand-copy"><strong>LOBBYING &amp; THE LAW</strong><small>STAFF ADMINISTRATION</small></span>
        </Link>
        <button className="admin-sidebar-toggle" type="button" onClick={() => setSidebarCollapsed((value) => !value)} aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"} title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {sidebarCollapsed ? "»" : "«"}
        </button>
      </div>

      <nav className="admin-nav-groups" aria-label={bn ? "প্রশাসনিক মেনু" : "Administration navigation"}>
        {groups.map((group) => {
          const visible = group.items.filter((item) => item[0] === "cms"
            ? (allowed.has("cms.pages.manage") || allowed.has("cms.content.manage"))
            : item[0] === "cases"
              ? (allowed.has("cases.view") || allowed.has("cases.file") || allowed.has("cases.manage"))
              : allowed.has(item[5]));
          if (!visible.length) return null;
          const expanded = expandedGroups[group.name as NavGroupName];
          return <section key={group.name} className={"admin-nav-group" + (expanded ? " is-expanded" : "")}>
            <button className="admin-sidebar-label" type="button" onClick={() => toggleGroup(group.name as NavGroupName)} aria-expanded={expanded} title={bn ? group.bn : group.name}>
              <span>{bn ? group.bn : group.name}</span><span className="admin-group-chevron">{expanded ? "−" : "+"}</span>
            </button>
            {expanded && <div className="admin-nav">
              {visible.map((item) => {
                const section = item[0] as Section;
                const childrenForItem = submenus[section]?.filter((link) => allowed.has(link.permission)) ?? [];
                const menuExpanded = openMenus.has(section);
                return <div key={section} className="admin-nav-entry">
                  <div className="admin-nav-item-row">
                    <Link href={"/" + locale + item[1]} className={"admin-nav-link" + (active === section ? " active" : "")} aria-current={active === section ? "page" : undefined} title={sidebarCollapsed ? (bn ? item[4] : item[3]) : undefined}>
                      <span className="admin-nav-icon">{item[2]}</span><span className="admin-nav-text">{bn ? item[4] : item[3]}</span>
                    </Link>
                    {childrenForItem.length > 0 && <button type="button" className="admin-nav-expand" onClick={() => toggleMenu(section)} aria-label={menuExpanded ? "Collapse submenu" : "Expand submenu"} aria-expanded={menuExpanded} title={menuExpanded ? "Collapse submenu" : "Expand submenu"}>{menuExpanded ? "⌄" : "›"}</button>}
                  </div>
                  {menuExpanded && childrenForItem.length > 0 && <div className="admin-nav-subitems">{childrenForItem.map((link) => <Link key={`${link.href}:${link.permission}`} href={"/" + locale + link.href} onClick={(event) => {
                    const target = new URL(event.currentTarget.href);
                    if (target.pathname !== window.location.pathname || !target.hash) return;
                    event.preventDefault();
                    if (window.location.hash === target.hash) {
                      document.getElementById(decodeURIComponent(target.hash.slice(1)))?.scrollIntoView({ behavior: "smooth", block: "start" });
                    } else {
                      window.location.hash = target.hash;
                    }
                  }}>{bn ? link.bn : link.en}</Link>)}</div>}
                </div>;
              })}
            </div>}
          </section>;
        })}
      </nav>

      <div className="admin-sidebar-spacer" />
      <div className="admin-sidebar-note"><strong>{bn ? "নিরাপদ কর্মক্ষেত্র" : "Secure workspace"}</strong><span>{bn ? "মেনু permission অনুযায়ী দেখানো হয়।" : "Navigation follows assigned permissions."}</span></div>
      <Link className="admin-sidebar-public" href={"/" + locale} title={bn ? "Public website-এ ফিরুন" : "Visit public website"}><span>{bn ? "Public website-এ ফিরুন" : "Visit public website"}</span><span>↗</span></Link>
    </aside>

    <div className="admin-main">
      <header className="admin-topbar">
        <div className="admin-topbar-context">
          <span>LLCA / STAFF ADMINISTRATION</span>
          <strong>{bn ? titles[active][1] : titles[active][0]}</strong>
          {user && <small className="admin-user-context">{user.name} · {user.role.replaceAll("_", " ")}</small>}
        </div>
        <div className="admin-topbar-actions">
          <span className="admin-secure-chip"><i /> {bn ? "নিরাপদ সেশন" : "Secure session"}</span>
          <Link className="admin-language-link" href={"/" + other + "/admin/" + active}>{bn ? "EN" : "বাংলা"}</Link>
          <button className="admin-theme-toggle" type="button" onClick={toggleTheme} aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"} title={theme === "light" ? "Dark mode" : "Light mode"}>
            <span aria-hidden="true">{theme === "light" ? "☾" : "☀"}</span><span>{theme === "light" ? (bn ? "ডার্ক" : "Dark") : (bn ? "লাইট" : "Light")}</span>
          </button>
          <div className="admin-profile-wrap">
            <button className="admin-profile-button" type="button" onClick={() => setProfileOpen((value) => !value)} aria-label="Open profile menu" aria-expanded={profileOpen}>
              <span className="admin-profile-avatar" aria-hidden="true">{user?.name?.trim().charAt(0).toUpperCase() || "A"}</span>
              <span className="admin-profile-name">{user?.name ?? (bn ? "অ্যাকাউন্ট" : "Account")}<small>{user?.role?.replaceAll("_", " ") ?? "Staff"}</small></span>
              <span className="admin-profile-chevron">⌄</span>
            </button>
            {profileOpen && <div className="admin-profile-menu">
              <div className="admin-profile-menu-head"><strong>{user?.name ?? "Staff account"}</strong><small>{user?.email ?? user?.role?.replaceAll("_", " ")}</small></div>
              <Link href={"/" + locale + "/admin/profile"} onClick={() => setProfileOpen(false)}>{bn ? "প্রোফাইল ও সেটিংস" : "Profile & settings"}</Link>
              <Link href={"/" + locale + "/admin/security"} onClick={() => setProfileOpen(false)}>{bn ? "নিরাপত্তা ও MFA" : "Security & MFA"}</Link>
              <Link href={"/" + locale} onClick={() => setProfileOpen(false)}>{bn ? "Public website" : "Public website"}</Link>
              <button type="button" onClick={() => void logout()}>{bn ? "সাইন আউট" : "Sign out"}</button>
            </div>}
          </div>
        </div>
      </header>
      <main key={active} className="admin-content">{children}</main>
      <footer className="admin-footer">Lobbying and The Law · {bn ? "অনুমোদিত কর্মীদের জন্য সংরক্ষিত" : "Restricted staff workspace"}</footer>
    </div>
  </div>;
}
