import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/locale";

export default function AdminAuthShell({
  locale,
  page,
  children,
}: {
  locale: Locale;
  page: "login" | "mfa";
  children: ReactNode;
}) {
  const bn = locale === "bn";
  const other = bn ? "en" : "bn";
  return (
    <div className="admin-auth-shell">
      <header className="admin-auth-topbar">
        <Link className="admin-auth-brand" href={"/" + locale}>
          <span className="admin-auth-brand-mark" aria-hidden="true">LL</span>
          <span className="admin-auth-brand-copy">
            <strong>LOBBYING &amp; THE LAW</strong>
            <small>LLCA · SECURE ADMINISTRATION</small>
          </span>
        </Link>
        <Link className="admin-auth-back" href={"/" + other + "/admin/" + page}>
          {bn ? "EN" : "বাংলা"}
        </Link>
        <Link className="admin-auth-back" href={"/" + locale}>
          {bn ? "মূল ওয়েবসাইটে ফিরুন" : "Back to website"} ↗
        </Link>
      </header>

      <div className="admin-auth-grid">
        <aside className="admin-auth-aside">
          <span className="admin-auth-kicker">LLCA / SECURE OPERATIONS</span>
          <h1>{bn ? "নিরাপদ ও দায়বদ্ধ কেস প্রশাসন।" : "Secure, accountable case administration."}</h1>
          <p>
            {bn
              ? "অনুমোদিত কর্মীদের জন্য নিয়ন্ত্রিত প্রবেশাধিকার, বহু-ধাপ যাচাই এবং সংবেদনশীল কেস তথ্যের অডিটযোগ্য ব্যবহার।"
              : "Controlled access for authorised personnel, multi-factor verification, and auditable handling of sensitive case information."}
          </p>
          <div className="admin-auth-benefits">
            <div><span>01</span>{bn ? "ভূমিকা-ভিত্তিক প্রবেশাধিকার" : "Role-based access controls"}</div>
            <div><span>02</span>{bn ? "বাধ্যতামূলক বহু-ধাপ নিরাপত্তা" : "Multi-factor security"}</div>
            <div><span>03</span>{bn ? "সংবেদনশীল কাজের অডিট ট্রেইল" : "Auditable sensitive actions"}</div>
          </div>
        </aside>
        <main className="admin-auth-card-area">{children}</main>
      </div>

      <footer className="admin-auth-footer">
        {bn
          ? "শুধুমাত্র অনুমোদিত LLCA কর্মীদের জন্য · সকল প্রবেশাধিকার ও নিরাপত্তা ঘটনা নথিভুক্ত হয়"
          : "For authorised LLCA personnel only · Access and security events are logged"}
      </footer>
    </div>
  );
}
