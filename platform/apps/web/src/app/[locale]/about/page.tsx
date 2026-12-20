import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }
export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">THE COMPANY / ABOUT</span><h1>{bn ? "আইন, নীতি ও ব্যবসার সংযোগস্থলে" : "Legal intelligence. Strategic influence."}</h1><p>{bn ? "২০০৯ সালে RJSC-তে নিবন্ধিত Lobbying and The Law (Bangladesh) Company Limited-এর অধীনে বিশেষায়িত সেবা ও কর্মসূচি।" : "Lobbying and The Law (Bangladesh) Company Limited brings together specialist programmes across law, business and public affairs."}</p></section>
    <section className="company-facts"><div><strong>2001</strong><span>{bn ? "প্রতিষ্ঠা" : "Established"}</span></div><div><strong>2009</strong><span>RJSC incorporation</span></div><div><strong>C-79496/09</strong><span>RJSC number</span></div></section>

    <section className="section-block company-track-section">
      <div className="section-heading">
        <div><span className="section-index">02 / REPORTED EXPERIENCE</span><h2>{bn ? "পেশাগত প্যানেল ও কাজের অভিজ্ঞতা" : "Professional panel and reported experience"}</h2></div>
        <p>{bn ? "কোম্পানির প্রকাশিত ব্রোশিওরে উল্লেখিত নির্বাচিত পরিসংখ্যান।" : "Selected figures stated in the company's published brochure."}</p>
      </div>
      <div className="company-track-grid">
        <article><strong>17</strong><h3>{bn ? "প্যানেল পেশাজীবী" : "Panel professionals"}</h3><p>{bn ? "মধ্যস্থতাকারী, CA, ব্যারিস্টার ও সাবেক জ্যেষ্ঠ কর্মকর্তা।" : "Mediators, CAs, barristers and former senior officers."}</p></article>
        <article><strong>67</strong><h3>{bn ? "COVID-19 বিল সংক্রান্ত মামলা" : "COVID-19 bill cases"}</h3><p>{bn ? "সরবরাহকারী ক্লায়েন্টদের পক্ষে জয়ের দাবি, ব্রোশিওরে প্রকাশিত।" : "Reported as won for supplier clients in the company brochure."}</p></article>
      </div>
      <p className="company-track-note">{bn ? "এগুলো প্রতিষ্ঠানের প্রকাশিত পরিসংখ্যান; বিস্তারিত কেস-তথ্য প্রকাশের আগে সমর্থনকারী নথি ও ক্লায়েন্টের অনুমতি যাচাই করা প্রয়োজন।" : "These are company-reported figures. Supporting records and client permissions should be checked before disclosing case-level information."}</p>
    </section>

    <section className="section-block"><div className="section-heading"><div><span className="section-index">01 / COMPANY OVERVIEW</span><h2>{bn ? "বাংলাদেশে দুই দশকেরও বেশি সময়ের পথচলা" : "More than two decades of work in Bangladesh"}</h2></div><p>{bn ? "কোম্পানির public profile-এ legal advocacy, government affairs, business support এবং institutional engagement-কে প্রধান অভিজ্ঞতার ক্ষেত্র হিসেবে তুলে ধরা হয়েছে।" : "The company's public profile describes experience across legal advocacy, government affairs, business support and institutional engagement."}</p></div>
      <div className="about-overview-grid">
        <div className="about-overview-image"><Image src="/images/home-hero-building.webp" alt={bn ? "Lobbying and The Law কোম্পানির স্থাপত্যিক পরিচিতি" : "Institutional architecture representing Lobbying and The Law"} width={1200} height={800} sizes="(max-width: 800px) 92vw, 44vw" /></div>
        <div className="about-story"><p>{bn ? "Lobbying and The Law বিভিন্ন আইনি, ব্যবসায়িক ও প্রাতিষ্ঠানিক বিষয়ে সমন্বিত সহায়তা প্রদানের উদ্দেশ্যে প্রতিষ্ঠিত। এর বর্তমান কার্যক্রম তিনটি পৃথক কর্মসূচির মাধ্যমে পরিচালিত হয়—LLCA, LL-CURE এবং Public Affairs." : "Lobbying and The Law was established to support complex legal, business and institutional matters through coordinated professional services. Its current programmes are organised into three distinct areas: LLCA, LL-CURE and Public Affairs."}</p><p>{bn ? "কোম্পানির বিদ্যমান public website-এ judicial, regulatory, financial, media এবং research-related পেশাগত অভিজ্ঞতার কথা বলা হয়েছে। Board ও team profiles পৃথকভাবে প্রকাশ করা হয়।" : "The company's public website describes professional experience across judicial, regulatory, financial, media and research-related work. Board and team profiles are published separately."}</p></div>
      </div>
    </section>
    <section className="section-block company-programmes"><div className="section-heading"><div><span className="section-index">02 / OUR PROGRAMMES</span><h2>{bn ? "তিনটি কার্যক্রম, পৃথক দায়িত্ব" : "Three programmes, distinct responsibilities"}</h2></div><p>{bn ? "Mediation, business restructuring research এবং lawful public affairs-এর কাজ আলাদা scope ও approval-এর অধীনে পরিচালিত হয়।" : "Mediation, business restructuring research and lawful public affairs are handled under distinct scopes and engagement approvals."}</p></div>
      <div className="programme-grid"><Link className="programme-card" href={"/"+locale+"/adr"}><span className="card-index">01 / MEDIATION</span><div><h3>LLCA</h3><p>{bn ? "মধ্যস্থতা ও প্রাতিষ্ঠানিক বিরোধ নিষ্পত্তি।" : "Mediation and institutional dispute resolution."}</p></div></Link><Link className="programme-card" href={"/"+locale+"/ll-cure"}><span className="card-index">02 / RESEARCH</span><div><h3>LL-CURE</h3><p>{bn ? "গবেষণা-ভিত্তিক ব্যবসা পুনর্গঠন ও curative legal strategy." : "Research-led business restructuring and curative legal strategy."}</p></div></Link><Link className="programme-card" href={"/"+locale+"/lobbying"}><span className="card-index">03 / PUBLIC AFFAIRS</span><div><h3>Lobbying</h3><p>{bn ? "আইনসম্মত stakeholder engagement ও policy dialogue." : "Lawful stakeholder engagement and policy dialogue."}</p></div></Link></div>
    </section>
    <section className="bank-feature"><div className="bank-feature-copy"><span className="section-index">03 / MEDIATION LISTING</span><h2>{bn ? "বাংলাদেশ ব্যাংকের মধ্যস্থতা-সংক্রান্ত তালিকায় অন্তর্ভুক্ত" : "Bangladesh Bank listing for mediation services"}</h2><p>{bn ? "BRPD-2 সার্কুলার লেটার নং ১৯, ২৯ নভেম্বর ২০২৬-এ প্রতিষ্ঠানের নাম অন্তর্ভুক্ত রয়েছে। তালিকাভুক্তির শর্ত ও প্রযোজ্য নির্দেশনা অনুসরণ সাপেক্ষে সেবা পরিচালিত হবে।" : "The company is named in BRPD-2 Circular Letter No. 19 dated 29 November 2026, subject to the terms of enlistment and applicable directions."}</p><a className="text-link" href="https://www.bb.org.bd/mediaroom/circulars/brpd-2/nov292026brpd-2l19.pdf" target="_blank" rel="noreferrer">{bn ? "অফিসিয়াল সার্কুলার" : "Official circular"} ↗</a></div><div className="bank-feature-aside"><span>BRPD-2 / 19</span><strong>29.11.2026</strong><p>{bn ? "বাংলাদেশ ব্যাংক" : "Bangladesh Bank"}</p></div></section>
    <section className="section-block"><div className="section-heading"><div><span className="section-index">04 / GOVERNANCE & CONTACT</span><h2>{bn ? "মানুষ, নীতি ও যোগাযোগ" : "People, principles and contact"}</h2></div><p>{bn ? "কোম্পানির উদ্দেশ্য, পরিচালনা পর্ষদ, পেশাগত টিম ও যোগাযোগের তথ্য।" : "Explore the company's purpose, board leadership, professional team and contact information."}</p></div><div className="about-link-grid">
      <Link className="about-link-card" href={"/"+locale+"/about/mission-vision-values"}><strong>{bn ? "মিশন, ভিশন ও মূলনীতি" : "Mission, Vision & Core Values"}</strong><span>{bn ? "আমাদের উদ্দেশ্য ও মূল্যবোধ" : "Our purpose and principles"} ↗</span></Link>
      <Link className="about-link-card" href={"/"+locale+"/board"}><strong>{bn ? "পরিচালনা পর্ষদ" : "Board of Directors"}</strong><span>{bn ? "কোম্পানির নেতৃত্ব" : "Company governance"} ↗</span></Link>
      <Link className="about-link-card" href={"/"+locale+"/team"}><strong>{bn ? "পেশাগত টিম" : "Professional team"}</strong><span>{bn ? "উপদেষ্টা ও কর্মীবৃন্দ" : "Advisers and staff"} ↗</span></Link>
      <Link className="about-link-card" href={"/"+locale+"/contact"}><strong>{bn ? "যোগাযোগ" : "Contact"}</strong><span>{bn ? "অফিস ও যোগাযোগের তথ্য" : "Office and contact details"} ↗</span></Link>
      <Link className="about-link-card" href={"/"+locale+"/recognition"}><strong>{bn ? "প্রাতিষ্ঠানিক স্বীকৃতি" : "Institutional recognition"}</strong><span>{bn ? "তালিকাভুক্তি ও অনুমোদিত নথি" : "Listing and approved credentials"} ↗</span></Link>
      <Link className="about-link-card" href={"/"+locale+"/governance"}><strong>{bn ? "নৈতিকতা ও সুশাসন" : "Ethics & governance"}</strong><span>{bn ? "নীতি, স্বচ্ছতা ও পেশাগত মান" : "Policies, transparency and standards"} ↗</span></Link>
      <Link className="about-link-card" href={"/"+locale+"/careers"}><strong>{bn ? "ক্যারিয়ার" : "Careers"}</strong><span>{bn ? "পেশাগত সুযোগ" : "Professional opportunities"} ↗</span></Link>
      <Link className="about-link-card" href={"/"+locale+"/case-studies"}><strong>{bn ? "Case Studies" : "Case studies"}</strong><span>{bn ? "অনুমোদিত কাজের অভিজ্ঞতা" : "Approved experience summaries"} ↗</span></Link>
    </div></section>
  </div>;
}
