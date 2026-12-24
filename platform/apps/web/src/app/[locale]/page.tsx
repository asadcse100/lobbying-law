import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { copy, isLocale, locales } from "@/lib/locale";
import PracticeAreaDirectory from "@/components/practice-area-directory";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw; const t = copy[locale]; const bn = locale === "bn";
  const steps = bn ? [["01","অনুরোধ","বিরোধের প্রাথমিক তথ্য জমা।"],["02","যাচাই ও সম্মতি","যোগ্যতা, পক্ষসমূহ ও লিখিত সম্মতি যাচাই।"],["03","নিরপেক্ষ নিয়োগ","স্বার্থের সংঘাত যাচাই করে মধ্যস্থতাকারী নিয়োগ।"],["04","মধ্যস্থতা","নির্ধারিত সেশনে কাঠামোবদ্ধ আলোচনা।"],["05","সমাপ্তি","সমঝোতা বা অন্য অনুমোদিত সমাপ্তি নথিভুক্ত।"]] : [["01","Request","Submit initial dispute information."],["02","Review & consent","Verify eligibility, parties and written consent."],["03","Neutral appointment","Screen conflicts and record mediator appointment."],["04","Mediation","Conduct structured sessions with the appointed neutral."],["05","Closure","Record settlement or another approved closure status."]];

  const practiceAreas = bn ? [
    { title: "Banking & Finance", description: "ঋণ পুনরুদ্ধার, NPL resolution, অর্থঋণ ও ধারা ১৩৮-সংক্রান্ত বিষয়, ব্যাংক অধিগ্রহণ এবং পুনঃঅর্থায়ন।", pillars: ["Mediation", "Lobbying", "Legal"] },
    { title: "Procurement & Government Contracts", description: "সরকারি বিল আদায়, Review Panel appeal, স্থগিত প্রকল্প, সময় বৃদ্ধি এবং blacklisting relief।", pillars: ["Mediation", "Lobbying", "Legal"] },
    { title: "Corporate & Commercial", description: "কোম্পানি গঠন, RJSC filing, চুক্তি, joint venture, M&A, governance এবং compliance।", pillars: ["Mediation", "Legal"] },
    { title: "Foreign Investment & Approvals", description: "BIDA, Bangladesh Bank, BSEC ও অন্যান্য অনুমোদন, লাইসেন্স এবং investor support।", pillars: ["Lobbying", "Legal"] },
    { title: "Energy, Mining & Infrastructure", description: "Exploration ও mining licence, power ও infrastructure project, G2G এবং PPP structure।", pillars: ["Lobbying", "Legal"] },
    { title: "Real Estate & Land", description: "Title verification, landowner-developer joint venture, সম্পত্তি বিরোধ এবং mortgage document।", pillars: ["Mediation", "Legal"] },
    { title: "Litigation & Constitutional Remedies", description: "High Court Division-এ writ, civil suit এবং Appellate Division-এ appeal ও review।", pillars: ["Legal"] },
    { title: "Mediation & Arbitration", description: "দেশীয় ও আন্তর্জাতিক arbitration, প্রাতিষ্ঠানিক mediation এবং award enforcement।", pillars: ["Mediation", "Legal"] },
    { title: "Tax, VAT & Customs", description: "NBR representation, assessment, refund, appeal এবং tribunal matter।", pillars: ["Lobbying", "Legal"] },
    { title: "Employment & Labour", description: "HR policy, service contract, labour court case এবং workplace dispute।", pillars: ["Mediation", "Legal"] },
    { title: "Criminal Defence & Investigations", description: "জামিন, quashment, ACC ও financial-crime defence এবং internal investigation।", pillars: ["Legal"] },
    { title: "Policy Advocacy & Public Affairs", description: "Position paper, stakeholder dialogue এবং industry body-র পক্ষে representation।", pillars: ["Lobbying"] }
  ] : [
    { title: "Banking & Finance", description: "Loan recovery, NPL resolution, Artha Rin and section 138 matters, bank acquisition and refinancing.", pillars: ["Mediation", "Lobbying", "Legal"] },
    { title: "Procurement & Government Contracts", description: "Bill realisation, Review Panel appeals, stalled projects, extension of time and blacklisting relief.", pillars: ["Mediation", "Lobbying", "Legal"] },
    { title: "Corporate & Commercial", description: "Company formation and RJSC filings, contracts, joint ventures, M&A, governance and compliance.", pillars: ["Mediation", "Legal"] },
    { title: "Foreign Investment & Approvals", description: "BIDA, Bangladesh Bank, BSEC and other approvals, licences and investor support.", pillars: ["Lobbying", "Legal"] },
    { title: "Energy, Mining & Infrastructure", description: "Exploration and mining licences, power and infrastructure projects, G2G and PPP structures.", pillars: ["Lobbying", "Legal"] },
    { title: "Real Estate & Land", description: "Title verification, landowner-developer joint ventures, property disputes and mortgage documents.", pillars: ["Mediation", "Legal"] },
    { title: "Litigation & Constitutional Remedies", description: "Writs in the High Court Division, civil suits, appeals and review before the Appellate Division.", pillars: ["Legal"] },
    { title: "Mediation & Arbitration", description: "Domestic and international arbitration, institutional mediation and enforcement of awards.", pillars: ["Mediation", "Legal"] },
    { title: "Tax, VAT & Customs", description: "NBR representation, assessments, refunds, appeals and tribunal matters.", pillars: ["Lobbying", "Legal"] },
    { title: "Employment & Labour", description: "HR policies, service contracts, labour court cases and workplace disputes.", pillars: ["Mediation", "Legal"] },
    { title: "Criminal Defence & Investigations", description: "Bail, quashment, ACC and financial-crime defence, and internal investigations.", pillars: ["Legal"] },
    { title: "Policy Advocacy & Public Affairs", description: "Position papers, stakeholder dialogue and representation for industry bodies.", pillars: ["Lobbying"] }
  ];
  const clientSectors = bn ? [
    ["Banks & Financial Institutions", "ব্যাংক, আর্থিক প্রতিষ্ঠান, NPL ও ঋণ পুনরুদ্ধার-সংক্রান্ত সহায়তা।"],
    ["Corporates & Business Groups", "কোম্পানি, ব্যবসায়িক গ্রুপ, চুক্তি ও commercial advisory।"],
    ["Government Contractors & Suppliers", "সরকারি ক্রয়, বিল আদায়, contract এবং procurement matter।"],
    ["Foreign Investors & JV Partners", "বিদেশি বিনিয়োগকারী, joint venture partner ও project sponsor।"],
    ["Industry Associations", "শিল্প সংগঠন, trade body এবং policy stakeholder।"],
    ["Individuals & Families", "ব্যক্তিগত, পারিবারিক, ভূমি ও অন্যান্য উপযুক্ত বিরোধ।"]
  ] : [
    ["Banks & Financial Institutions", "Banking, NPL, loan recovery and institutional dispute support."],
    ["Corporates & Business Groups", "Company, contract, governance and commercial advisory matters."],
    ["Government Contractors & Suppliers", "Public procurement, bill realisation and contract matters."],
    ["Foreign Investors & JV Partners", "Foreign investors, joint-venture partners and project sponsors."],
    ["Industry Associations", "Industry bodies, trade associations and policy stakeholders."],
    ["Individuals & Families", "Appropriate personal, family, land and other civil disputes."]
  ];
  const workMethod = bn ? [
    ["01", "One door", "একটি intake, একটি file এবং সমন্বিত যোগাযোগের জায়গা।"],
    ["02", "Joint diagnosis", "আইনি, regulatory এবং commercial review।"],
    ["03", "The right route", "প্রয়োজন অনুযায়ী সমঝোতা, engagement অথবা litigation।"],
    ["04", "One report", "ক্লায়েন্টকে অগ্রগতি ও ফলাফলের সমন্বিত প্রতিবেদন।"]
  ] : [
    ["01", "One door", "One intake, one file and one coordinated point of contact."],
    ["02", "Joint diagnosis", "Legal, regulatory and commercial review."],
    ["03", "The right route", "Settle, engage or litigate—in the appropriate sequence."],
    ["04", "One report", "A consolidated progress and outcome report for the client."]
  ];

  return <div className="homepage">
    <section className="hero-section">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-line" />{t.eyebrow}</div>
        <p className="hero-overline">LLCA · LOBBYING AND THE LAW MEDIATION CENTRE</p>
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
        <span className="home-hero-seal">L&amp;L<small>EST. 2001</small></span>
        <div className="home-hero-caption"><span>01</span><strong>{bn ? "আইনের ভিত্তিতে কৌশলগত প্রতিনিধিত্ব" : "STRATEGIC ADVOCACY ROOTED IN LAW"}</strong></div>
      </div>
    </section>
    <section className="trust-band"><div className="trust-symbol">✓</div><div><strong>{t.trust}</strong><span>{t.trustSub}</span></div><a href="https://www.bb.org.bd/mediaroom/circulars/brpd-2/nov292026brpd-2l19.pdf" target="_blank" rel="noreferrer">{bn ? "সার্কুলার দেখুন" : "View official circular"} ↗</a></section>
    <section className="section-block" id="programmes"><div className="section-heading"><div><span className="section-index">01 / PROGRAMMES</span><h2>{t.programmesTitle}</h2></div><p>{t.programmesIntro}</p></div><div className="programme-grid home-programme-grid"><Link className="programme-card programme-featured" href={`/${locale}/adr`}><span className="card-index">01 / MEDIATION</span><div><h3>LLCA</h3><p>{bn ? "ব্যাংক ঋণ পুনরুদ্ধারসহ বাণিজ্যিক ও প্রাতিষ্ঠানিক বিরোধে মধ্যস্থতা।" : "Mediation for bank recovery and commercial or institutional disputes."}</p></div><span className="card-arrow">↗</span></Link><Link href={`/${locale}/ll-cure`} className="programme-card"><span className="card-index">02 / BUSINESS RECOVERY</span><div><h3>LL-CURE</h3><p>{bn ? "গবেষণা, আইনগত কৌশল ও ব্যবসা পুনর্গঠন সহায়তা।" : "Research-led legal strategy and business restructuring support."}</p></div><span className="card-arrow">↗</span></Link><Link href={`/${locale}/lobbying`} className="programme-card"><span className="card-index">03 / PUBLIC AFFAIRS</span><div><h3>Lobbying</h3><p>{bn ? "আইনসম্মত জন-সম্পর্ক, নীতিগত সংলাপ ও নিয়ন্ত্রক সংস্থার সঙ্গে যোগাযোগ।" : "Lawful public affairs, policy dialogue and regulatory engagement."}</p></div><span className="card-arrow">↗</span></Link><Link href={`/${locale}/resources`} className="programme-card"><span className="card-index">04 / LEGAL FRAMEWORK</span><div><h3>Law</h3><p>{bn ? "আইনগত কাঠামো, প্রযোজ্য বিধিমালা, নিয়ন্ত্রক নির্দেশনা ও অনুমোদিত রিসোর্স।" : "Legal frameworks, applicable rules, regulatory guidance and approved resources."}</p></div><span className="card-arrow">↗</span></Link></div></section>
    <section className="bank-feature" id="bank-recovery"><div className="bank-feature-copy"><span className="section-index">02 / SPECIALIST MEDIATION SERVICE</span><h2>{bn ? "ব্যাংক ঋণ পুনরুদ্ধারে কাঠামোবদ্ধ মধ্যস্থতা" : "Structured mediation for bank recovery disputes"}</h2><p>{bn ? "ব্যাংক, ফাইন্যান্স কোম্পানি ও ঋণগ্রহীতার মধ্যে পারস্পরিক সম্মতির ভিত্তিতে বিরোধ নিষ্পত্তির একটি প্রাতিষ্ঠানিক প্রক্রিয়া।" : "An institutional process for banks, finance companies and borrowers to explore dispute resolution by mutual written consent."}</p><Link className="text-link" href={`/${locale}/bank-recovery-adr`}>{bn ? "প্রক্রিয়া ও যোগ্যতা জানুন" : "Explore the process and eligibility"} ↗</Link></div><div className="bank-feature-aside"><span>BRPD-2 / 19</span><strong>29.11.2026</strong><p>{bn ? "বাংলাদেশ ব্যাংকের তালিকাভুক্তির সার্কুলার" : "Bangladesh Bank intermediary listing circular"}</p><div className="aside-rule" /><small>{bn ? "পারস্পরিক লিখিত সম্মতি আবশ্যক" : "Mutual written consent required"}</small></div></section>
    <section className="section-block process-section"><div className="section-heading"><div><span className="section-index">03 / THE JOURNEY</span><h2>{t.processTitle}</h2></div><p>{t.processIntro}</p></div><div className="process-steps">{steps.map(([n,title,desc])=><div className="process-step" key={n}><span>{n}</span><h3>{title}</h3><p>{desc}</p></div>)}</div></section>
    <section className="about-strip" id="about"><div><span className="section-index">04 / ABOUT THE COMPANY</span><h2>{bn ? "আইন, সরকার ও ব্যবসার সংযোগস্থলে অভিজ্ঞতা।" : "Experience at the intersection of law, government and business."}</h2><p>{bn ? "Lobbying and The Law-এর অধীনে LLCA, LL-CURE এবং Public Affairs কার্যক্রম সমন্বিতভাবে পরিচালিত হয়।" : "LLCA, LL-CURE and Public Affairs are distinct programmes within Lobbying and The Law."}</p></div><Link className="text-link" href={`/${locale}/about`}>{bn ? "কোম্পানি সম্পর্কে জানুন" : "Company overview"} ↗</Link></section>
    <section className="closing-cta" id="contact"><div><span className="section-index">05 / BEGIN WITH A CONVERSATION</span><h2>{bn ? "বিরোধের বিষয়টি আমাদের জানান।" : "Start with a confidential conversation."}</h2><p>{bn ? "আমাদের টিম প্রাথমিক তথ্য পর্যালোচনা করে পরবর্তী ধাপ জানাবে।" : "Our team can review the initial information and explain the next procedural step."}</p></div><Link className="button button-light" href={`/${locale}/apply`}>{t.apply} ↗</Link></section>

    <section className="section-block coverage-section" id="practice-areas">
      <div className="coverage-intro">
        <div>
          <span className="section-index">06 / SUBJECTS WE COVER</span>
          <h2>{bn ? "১২টি Practice Area। তিনটি সমন্বিত সেবা-পিলার।" : "12 practice areas. Three integrated service pillars."}</h2>
          <p>{bn ? "প্রতিটি বিষয় প্রয়োজন অনুযায়ী Mediation, Lobbying এবং Legal—এক বা একাধিক পিলারের মাধ্যমে পরিচালিত হতে পারে।" : "Each matter is handled through the pillar it needs—Mediation, Lobbying, Legal, or more than one."}</p>
        </div>
        <div className="pillars-visual">
          <svg viewBox="0 0 680 224" role="img" aria-label={bn ? "Mediation, Lobbying ও Legal—এক প্রতিষ্ঠানের তিনটি সেবা-পিলার" : "Mediation, Lobbying and Legal: three service pillars under one firm"}>
            <path d="M42 69 L340 13 L638 69" fill="none" stroke="#b38a4c" strokeWidth="5" strokeLinecap="round" />
            <text x="340" y="49" textAnchor="middle" fill="#73562f" fontSize="15" fontWeight="700" letterSpacing="3">ONE UMBRELLA</text>
            <rect x="36" y="83" width="194" height="106" rx="5" fill="#eaf1f5" stroke="#b9cbd5" strokeWidth="1.5" />
            <rect x="243" y="83" width="194" height="106" rx="5" fill="#f5f0e6" stroke="#d7c5a1" strokeWidth="1.5" />
            <rect x="450" y="83" width="194" height="106" rx="5" fill="#f3ebef" stroke="#d4bdc8" strokeWidth="1.5" />
            <text x="133" y="116" textAnchor="middle" fill="#35576b" fontSize="12" fontWeight="700" letterSpacing="2">PILLAR 01</text>
            <text x="133" y="151" textAnchor="middle" fill="#203b4d" fontSize="23" fontWeight="600">Mediation</text>
            <text x="340" y="116" textAnchor="middle" fill="#795d30" fontSize="12" fontWeight="700" letterSpacing="2">PILLAR 02</text>
            <text x="340" y="151" textAnchor="middle" fill="#49391f" fontSize="23" fontWeight="600">Lobbying</text>
            <text x="547" y="116" textAnchor="middle" fill="#72485c" fontSize="12" fontWeight="700" letterSpacing="2">PILLAR 03</text>
            <text x="547" y="151" textAnchor="middle" fill="#4c3040" fontSize="23" fontWeight="600">Legal</text>
            <text x="340" y="216" textAnchor="middle" fill="#596b75" fontSize="11" fontWeight="700" letterSpacing="2">ONE FIRM · ONE FILE · ONE POINT OF CONTACT</text>
          </svg>
        </div>
      </div>
      <PracticeAreaDirectory locale={locale} fallback={practiceAreas} />
    </section>

    <section className="section-block client-sector-section">
      <div className="section-heading">
        <div><span className="section-index">07 / WHO WE SERVE</span><h2>{bn ? "যাদের পাশে আমরা কাজ করি" : "Who we serve"}</h2></div>
        <p>{bn ? "প্রতিষ্ঠান, ব্যবসা, বিনিয়োগকারী এবং ব্যক্তি—বিষয়ভিত্তিক প্রয়োজন অনুযায়ী সমন্বিত পেশাগত সহায়তা।" : "Institutions, businesses, investors and individuals receive coordinated support shaped around the matter at hand."}</p>
      </div>
      <div className="client-sector-grid">
        {clientSectors.map(([title, description], index) => (
          <article className="client-sector-card" key={title}>
            <span>{String(index + 1).padStart(2, "0")}</span><div><h3>{title}</h3><p>{description}</p></div>
          </article>
        ))}
      </div>
    </section>

    <section className="section-block one-file-section">
      <div className="section-heading">
        <div><span className="section-index">08 / HOW WE WORK</span><h2>{bn ? "একটি দরজা, একটি ফাইল, একটি প্রতিবেদন" : "One door. One file. One report."}</h2></div>
        <p>{bn ? "একাধিক বিষয়ে আলাদা আলাদা জায়গায় শুরু না করে, সমন্বিত পর্যালোচনার মাধ্যমে উপযুক্ত পেশাগত পথ নির্ধারণ।" : "A coordinated entry point for matters that may require legal, regulatory and commercial input."}</p>
      </div>
      <div className="one-file-grid">
        {workMethod.map(([number, title, description]) => (
          <article className="one-file-step" key={number}>
            <span className="one-file-number">{number}</span><h3>{title}</h3><p>{description}</p>
          </article>
        ))}
      </div>
    </section>

    <section className="track-record-band">
      <div className="track-record-heading">
        <span className="section-index">{bn ? "09 / প্রকাশিত অভিজ্ঞতার পরিসংখ্যান" : "09 / REPORTED TRACK RECORD"}</span>
        <h2>{bn ? "অভিজ্ঞতা, প্যানেল ও কাজের পরিধি" : "Experience, professional panel and reported outcomes"}</h2>
      </div>
      <div className="track-record-grid">
        <div className="track-record-card"><strong>17</strong><span>{bn ? "প্যানেল পেশাজীবী" : "Panel professionals"}</span><small>{bn ? "মধ্যস্থতাকারী, CA, ব্যারিস্টার ও সাবেক জ্যেষ্ঠ কর্মকর্তা" : "Mediators, CAs, barristers and former senior officers"}</small></div>
        <div className="track-record-card"><strong>67</strong><span>{bn ? "COVID-19 বিল সংক্রান্ত মামলা" : "COVID-19 bill cases"}</span><small>{bn ? "সরবরাহকারী ক্লায়েন্টদের পক্ষে জয়ের দাবি—ব্রোশিওরে প্রকাশিত" : "Reported as won for supplier clients in the company brochure"}</small></div>
      </div>
      <p className="track-record-note">{bn ? "পরিসংখ্যানগুলো প্রতিষ্ঠানের প্রকাশিত ব্রোশিওর থেকে নেওয়া। নির্দিষ্ট কেস, পরিচয় বা ফলাফল প্রকাশের আগে নথি ও ক্লায়েন্টের অনুমতি যাচাই করতে হবে।" : "Figures are taken from the company brochure. Supporting records and client permissions should be checked before publishing individual case details."}</p>
      <Link className="text-link" href={"/"+locale+"/case-studies"}>{bn ? "যাচাইকৃত Case Studies দেখুন" : "Explore approved case studies"} ↗</Link>
    </section>

  </div>;
}
