import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { copy, isLocale, locales } from "@/lib/locale";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw; const t = copy[locale]; const bn = locale === "bn";
  const steps = bn ? [["01","অনুরোধ","বিরোধের প্রাথমিক তথ্য জমা।"],["02","যাচাই ও সম্মতি","যোগ্যতা, পক্ষসমূহ ও লিখিত সম্মতি যাচাই।"],["03","নিরপেক্ষ নিয়োগ","স্বার্থের সংঘাত যাচাই করে মধ্যস্থতাকারী নিয়োগ।"],["04","মধ্যস্থতা","নির্ধারিত সেশনে কাঠামোবদ্ধ আলোচনা।"],["05","সমাপ্তি","সমঝোতা বা অন্য অনুমোদিত সমাপ্তি নথিভুক্ত।"]] : [["01","Request","Submit initial dispute information."],["02","Review & consent","Verify eligibility, parties and written consent."],["03","Neutral appointment","Screen conflicts and record mediator appointment."],["04","Mediation","Conduct structured sessions with the appointed neutral."],["05","Closure","Record settlement or another approved closure status."]];
  return <>
    <section className="hero-section">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-line" />{t.eyebrow}</div>
        <p className="hero-overline">LLCA · LOBBYING AND THE LAW CENTER FOR ADR</p>
        <h1>{t.headlineA}<br /><em>{t.headlineB}</em></h1>
        <p className="hero-intro">{t.intro}</p>
        <div className="hero-buttons">
          <Link className="button" href={`/${locale}/apply`}>{t.primary} ↗</Link>
          <Link className="button button-outline" href={`/${locale}/ma-capital-advisor`}>{t.secondary} →</Link>
        </div>
        <div className="hero-note"><span className="note-mark">●</span><span>{t.disclaimer}</span></div>
      </div>
      <div className="home-hero-visual">
        <Image src="/images/home-hero-building.webp" alt={bn ? "Lobbying and The Law-এর স্থাপত্যিক পরিচিতি" : "Architectural columns and lantern at the heart of Lobbying and The Law"} width={1600} height={800} priority sizes="(max-width: 850px) 92vw, 48vw" />
        <Image className="home-hero-logo" src="https://lobbyingandlaw.com/images/logo.png" alt="Lobbying and The Law official emblem" width={512} height={512} priority />
        <div className="home-hero-caption"><span>01</span><strong>{bn ? "আইনের ভিত্তিতে কৌশলগত প্রতিনিধিত্ব" : "STRATEGIC ADVOCACY ROOTED IN LAW"}</strong></div>
      </div>
    </section>
    <section className="trust-band"><div className="trust-symbol">✓</div><div><strong>{t.trust}</strong><span>{t.trustSub}</span></div><a href="https://www.bb.org.bd/mediaroom/circulars/brpd-2/nov292026brpd-2l19.pdf" target="_blank" rel="noreferrer">{bn ? "সার্কুলার দেখুন" : "View official circular"} ↗</a></section>
    <section className="section-block" id="programmes"><div className="section-heading"><div><span className="section-index">01 / PROGRAMMES</span><h2>{t.programmesTitle}</h2></div><p>{t.programmesIntro}</p></div><div className="programme-grid"><Link className="programme-card programme-featured" href={`/${locale}/adr`}><span className="card-index">01 / FLAGSHIP</span><div><h3>LLCA</h3><p>{bn ? "ব্যাংক ঋণ পুনরুদ্ধারসহ বাণিজ্যিক ও প্রাতিষ্ঠানিক বিরোধে মধ্যস্থতা।" : "Mediation for bank recovery and commercial or institutional disputes."}</p></div><span className="card-arrow">↗</span></Link><Link href={`/${locale}/ll-cure`} className="programme-card"><span className="card-index">02 / BUSINESS RECOVERY</span><div><h3>LL-CURE</h3><p>{bn ? "গবেষণা, আইনগত কৌশল ও ব্যবসা পুনর্গঠন সহায়তা।" : "Research-led legal strategy and business restructuring support."}</p></div><span className="card-arrow">↗</span></Link><Link href={`/${locale}/lobbying`} className="programme-card"><span className="card-index">03 / PUBLIC AFFAIRS</span><div><h3>Lobbying</h3><p>{bn ? "আইনসম্মত জন-সম্পর্ক, নীতিগত সংলাপ ও নিয়ন্ত্রক সংস্থার সঙ্গে যোগাযোগ।" : "Lawful public affairs, policy dialogue and regulatory engagement."}</p></div><span className="card-arrow">↗</span></Link></div></section>
    <section className="bank-feature" id="bank-recovery"><div className="bank-feature-copy"><span className="section-index">02 / SPECIALIST MEDIATION SERVICE</span><h2>{bn ? "ব্যাংক ঋণ পুনরুদ্ধারে কাঠামোবদ্ধ মধ্যস্থতা" : "Structured mediation for bank recovery disputes"}</h2><p>{bn ? "ব্যাংক, ফাইন্যান্স কোম্পানি ও ঋণগ্রহীতার মধ্যে পারস্পরিক সম্মতির ভিত্তিতে বিরোধ নিষ্পত্তির একটি প্রাতিষ্ঠানিক প্রক্রিয়া।" : "An institutional process for banks, finance companies and borrowers to explore dispute resolution by mutual written consent."}</p><Link className="text-link" href={`/${locale}/bank-recovery-adr`}>{bn ? "প্রক্রিয়া ও যোগ্যতা জানুন" : "Explore the process and eligibility"} ↗</Link></div><div className="bank-feature-aside"><span>BRPD-2 / 19</span><strong>29.11.2026</strong><p>{bn ? "বাংলাদেশ ব্যাংকের তালিকাভুক্তির সার্কুলার" : "Bangladesh Bank intermediary listing circular"}</p><div className="aside-rule" /><small>{bn ? "পারস্পরিক লিখিত সম্মতি আবশ্যক" : "Mutual written consent required"}</small></div></section>
    <section className="section-block process-section"><div className="section-heading"><div><span className="section-index">03 / THE JOURNEY</span><h2>{t.processTitle}</h2></div><p>{t.processIntro}</p></div><div className="process-steps">{steps.map(([n,title,desc])=><div className="process-step" key={n}><span>{n}</span><h3>{title}</h3><p>{desc}</p></div>)}</div></section>
    <section className="about-strip" id="about"><div><span className="section-index">04 / ABOUT THE COMPANY</span><h2>{bn ? "আইন, সরকার ও ব্যবসার সংযোগস্থলে অভিজ্ঞতা।" : "Experience at the intersection of law, government and business."}</h2><p>{bn ? "Lobbying and The Law-এর অধীনে LLCA, LL-CURE এবং Public Affairs কার্যক্রম সমন্বিতভাবে পরিচালিত হয়।" : "LLCA, LL-CURE and Public Affairs are distinct programmes within Lobbying and The Law."}</p></div><Link className="text-link" href={`/${locale}/about`}>{bn ? "কোম্পানি সম্পর্কে জানুন" : "Company overview"} ↗</Link></section>
    <section className="closing-cta" id="contact"><div><span className="section-index">05 / BEGIN WITH A CONVERSATION</span><h2>{bn ? "বিরোধের বিষয়টি আমাদের জানান।" : "Start with a confidential conversation."}</h2><p>{bn ? "আমাদের টিম প্রাথমিক তথ্য পর্যালোচনা করে পরবর্তী ধাপ জানাবে।" : "Our team can review the initial information and explain the next procedural step."}</p></div><Link className="button button-light" href={`/${locale}/apply`}>{t.apply} ↗</Link></section>
  </>;
}
