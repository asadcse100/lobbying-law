import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/locale";

type LoginAudience = "staff" | "client" | "mediator" | "partner" | "account";

export default function AdminAuthShell({
  locale,
  page,
  audience = "staff",
  children,
}: {
  locale: Locale;
  page: "login" | "mfa";
  audience?: LoginAudience;
  children: ReactNode;
}) {
  const bn = locale === "bn";
  const portalAudience = audience === "client" || audience === "mediator" || audience === "partner";
  const other = bn ? "en" : "bn";
  const audiencePath: Record<LoginAudience, string> = {
    staff: "/admin/login",
    client: "/client/login",
    mediator: "/mediator/login",
    partner: "/partner/login",
    account: "/admin/mfa",
  };
  const content = {
    staff: {
      brand: "LLCA · SECURE ADMINISTRATION",
      kicker: "LLCA / SECURE OPERATIONS",
      heading: bn ? "নিরাপদ ও দায়বদ্ধ কেস প্রশাসন।" : "Secure, accountable case administration.",
      intro: bn ? "অনুমোদিত কর্মীদের জন্য নিয়ন্ত্রিত প্রবেশাধিকার, বহু-ধাপ যাচাই এবং সংবেদনশীল কেস তথ্যের অডিটযোগ্য ব্যবহার।" : "Controlled access for authorised personnel, multi-factor verification, and auditable handling of sensitive case information.",
      benefits: [bn ? "ভূমিকা-ভিত্তিক প্রবেশাধিকার" : "Role-based access controls", bn ? "বাধ্যতামূলক বহু-ধাপ নিরাপত্তা" : "Multi-factor security", bn ? "সংবেদনশীল কাজের অডিট ট্রেইল" : "Auditable sensitive actions"],
      footer: bn ? "শুধুমাত্র অনুমোদিত LLCA কর্মীদের জন্য" : "For authorised LLCA staff only",
    },
    client: {
      brand: "LLCA · CLIENT PORTAL",
      kicker: "LLCA / CLIENT SERVICES",
      heading: bn ? "আপনার মধ্যস্থতা কেসের নিরাপদ প্রবেশদ্বার।" : "Your secure gateway to mediation matters.",
      intro: bn ? "আপনার অনুমোদিত কেস, সম্মতি, শুনানির সময়সূচি ও নথি নিরাপদে দেখুন।" : "Securely access your authorised cases, consent records, hearing schedules and documents.",
      benefits: [bn ? "শুধু আমন্ত্রিত কেস" : "Invitation-based case access", bn ? "দুই-ধাপ নিরাপত্তা" : "Two-factor authentication", bn ? "ব্যক্তিগত ও প্রতিষ্ঠানভিত্তিক নথি" : "Private and organisation documents"],
      footer: bn ? "শুধুমাত্র যাচাইকৃত ক্লায়েন্ট ও অনুমোদিত প্রতিনিধিদের জন্য" : "For verified clients and authorised representatives only",
    },
    mediator: {
      brand: "LLCA · MEDIATOR PORTAL",
      kicker: "LLCA / MEDIATOR SERVICES",
      heading: bn ? "নিরপেক্ষ মধ্যস্থতার জন্য নিরাপদ কর্মপরিসর।" : "A secure workspace for impartial mediation.",
      intro: bn ? "নিয়োগ, স্বার্থের সংঘাত ঘোষণা, শুনানি ও অনুমোদিত কেস-তথ্যে নিয়ন্ত্রিত প্রবেশ।" : "Controlled access to appointments, conflict declarations, hearings and authorised case information.",
      benefits: [bn ? "কেসভিত্তিক নিয়োগ" : "Case-specific appointments", bn ? "স্বার্থের সংঘাত যাচাই" : "Conflict-of-interest screening", bn ? "সীমিত ও নিরাপদ তথ্যপ্রবেশ" : "Restricted information access"],
      footer: bn ? "শুধুমাত্র যাচাইকৃত ও নিযুক্ত মধ্যস্থতাকারীদের জন্য" : "For verified and appointed mediators only",
    },
    account: {
      brand: "LLCA · ACCOUNT SECURITY",
      kicker: "LLCA / ACCOUNT VERIFICATION",
      heading: bn ? "আপনার অ্যাকাউন্ট সুরক্ষিত করুন।" : "Secure your account before continuing.",
      intro: bn ? "সংবেদনশীল কেস ও প্রশাসনিক তথ্যে প্রবেশের আগে authenticator-ভিত্তিক দুই-ধাপ যাচাই সম্পন্ন করুন।" : "Complete authenticator-based two-factor verification before accessing protected case or administration services.",
      benefits: [bn ? "Authenticator যাচাই" : "Authenticator verification", bn ? "নিরাপদ recovery code" : "Secure recovery codes", bn ? "অ্যাকাউন্টভিত্তিক প্রবেশাধিকার" : "Account-specific access"],
      footer: bn ? "অ্যাকাউন্টের নিরাপত্তা যাচাই সম্পন্ন না হওয়া পর্যন্ত সুরক্ষিত সেবা ব্যবহার করা যাবে না" : "Protected services remain unavailable until account security verification is complete",
    },
    partner: {
      brand: "LLCA · PARTNER PORTAL",
      kicker: "LLCA / PARTNER SERVICES",
      heading: bn ? "অংশীদারদের জন্য নিরাপদ কর্মপরিসর।" : "A secure workspace for institutional partners.",
      intro: bn ? "অনুমোদিত অ্যাসাইনমেন্ট ও সংশ্লিষ্ট কেস-তথ্যে নিয়ন্ত্রিত প্রবেশ।" : "Controlled access to authorised assignments and related case information.",
      benefits: [bn ? "অনুমোদিত অ্যাসাইনমেন্ট" : "Authorised assignments", bn ? "দুই-ধাপ নিরাপত্তা" : "Two-factor authentication", bn ? "অডিটযোগ্য কার্যক্রম" : "Auditable activity"],
      footer: bn ? "শুধুমাত্র অনুমোদিত অংশীদারদের জন্য" : "For authorised partners only",
    },
  }[audience];

  const accessHelp = page !== "login" ? null : ({
    staff: null,
    account: null,
    client: {
      kicker: bn ? "কেস পোর্টালে প্রবেশাধিকার" : "CLIENT PORTAL ACCESS",
      title: bn ? "মধ্যস্থতার আবেদন দিয়ে শুরু করুন" : "Start with a mediation application",
      description: bn
        ? "ক্লায়েন্ট পোর্টালে উন্মুক্ত Registration নেই। আবেদন পর্যালোচনা ও Case নিবন্ধনের পর অনুমোদিত আমন্ত্রণ পাঠানো হলে Account সক্রিয় করতে পারবেন।"
        : "Client accounts are not created through public self-registration. After review and case registration, an authorised invitation will let you activate your account.",
      href: "/apply",
      label: bn ? "মধ্যস্থতার জন্য আবেদন" : "Apply for Mediation",
    },
    mediator: {
      kicker: bn ? "প্যানেলে অন্তর্ভুক্তির আবেদন" : "MEDIATOR PANEL APPLICATION",
      title: bn ? "মধ্যস্থতাকারী হিসেবে আবেদন করুন" : "Apply to join the mediator panel",
      description: bn
        ? "আপনার পেশাগত যোগ্যতা ও অভিজ্ঞতা জমা দিন। আবেদন যাচাই ও আনুষ্ঠানিক Case Appointment-এর পর নিরাপদ Login Invitation দেওয়া হবে।"
        : "Submit your professional qualifications and experience. Secure portal access follows application review and a formal case-specific appointment invitation.",
      href: "/mediators/apply",
      label: bn ? "মধ্যস্থতাকারী হিসেবে আবেদন" : "Apply as a Mediator",
    },
    partner: {
      kicker: bn ? "প্রাতিষ্ঠানিক সহযোগিতার আবেদন" : "PARTNER APPLICATION",
      title: bn ? "পার্টনার হিসেবে যুক্ত হোন" : "Apply to become a partner",
      description: bn
        ? "প্রতিষ্ঠানের তথ্য ও সহযোগিতার প্রস্তাব পাঠান। যাচাই ও অনুমোদনের পর Admin আপনার প্রতিষ্ঠানের জন্য Partner Account ও প্রাসঙ্গিক Access ব্যবস্থা করবে।"
        : "Share your organisation details and collaboration proposal. Following verification and approval, the LLCA team will arrange the appropriate partner account and access.",
      href: "/partners",
      label: bn ? "পার্টনার হিসেবে আবেদন" : "Apply as a Partner",
    },
  }[audience]);

  return (
    <div className={`admin-auth-shell${portalAudience ? " admin-auth-shell--portal" : ""}`}>
      <header className="admin-auth-topbar">
        <Link className="admin-auth-brand" href={"/" + locale}>
          <Image className="admin-auth-brand-logo" src="/images/logo.png" alt="Lobbying & The Law" width={58} height={58} />
          <span className="admin-auth-brand-copy">
            <strong>LOBBYING &amp; THE LAW</strong>
            <small>{content.brand}</small>
          </span>
        </Link>
        <Link className="admin-auth-back" href={"/" + other + audiencePath[audience]}>
          {bn ? "EN" : "বাংলা"}
        </Link>
        <Link className="admin-auth-back" href={"/" + locale}>
          {bn ? "মূল ওয়েবসাইটে ফিরুন" : "Back to website"} ↗
        </Link>
      </header>

      <div className="admin-auth-grid">
        <aside className="admin-auth-aside">
          <span className="admin-auth-kicker">{content.kicker}</span>
          <h1>{content.heading}</h1>
          <p>{content.intro}</p>
          <div className="admin-auth-benefits">
            {content.benefits.map((benefit, index) => <div key={benefit}><span>{String(index + 1).padStart(2, "0")}</span>{benefit}</div>)}
          </div>
        </aside>
        <main className="admin-auth-card-area">
          {children}
          {accessHelp && (
            <section className="auth-application-access" aria-label={accessHelp.kicker}>
              <div>
                <span className="section-index">{accessHelp.kicker}</span>
                <strong>{accessHelp.title}</strong>
                <p>{accessHelp.description}</p>
              </div>
              <Link className="auth-application-link" href={"/" + locale + accessHelp.href}>
                {accessHelp.label} <span aria-hidden="true">↗</span>
              </Link>
            </section>
          )}
        </main>
      </div>

      <footer className="admin-auth-footer">{content.footer}</footer>
    </div>
  );
}
