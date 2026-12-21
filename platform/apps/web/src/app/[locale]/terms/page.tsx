import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import ManagedLegalPage from "@/components/managed-legal-page";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <ManagedLegalPage locale={locale} type="terms_of_use" fallback={<div className="inner-page legal-notice-page">
    <section className="inner-hero"><span className="section-index">LEGAL / TERMS</span><h1>{bn ? "ওয়েবসাইট ব্যবহারের শর্ত" : "Website terms of use"}</h1><p>{bn ? "এই পৃষ্ঠাটি review draft; কোম্পানির অনুমোদিত terms ও আইনগত পর্যালোচনা ছাড়া final terms নয়।" : "This is a review draft, not the final terms. Company approval and legal review are required before publication."}</p></section>
    <section className="section-block legal-draft"><div className="draft-label">{bn ? "পর্যালোচনাধীন খসড়া" : "DRAFT — REQUIRES APPROVAL"}</div>
      <h2>{bn ? "ওয়েবসাইটের তথ্য" : "Website information"}</h2><p>{bn ? "এই ওয়েবসাইটের সাধারণ তথ্য প্রাথমিক ধারণার জন্য। এটি কোনো নির্দিষ্ট ঘটনার legal opinion, legal advice, mediation offer বা professional engagement তৈরি করে না।" : "General information on this website is for orientation. It is not a legal opinion, legal advice, an offer to mediate a specific dispute or creation of a professional engagement."}</p>
      <h2>{bn ? "ADR অনুরোধ" : "ADR requests"}</h2><p>{bn ? "প্রাথমিক অনুরোধ জমা দিলেই মামলা গ্রহণ বা mediation শুরু হয় না। প্রযোজ্য নির্দেশনা, eligibility review এবং প্রয়োজনীয় পক্ষসমূহের পারস্পরিক লিখিত সম্মতি প্রক্রিয়ার পূর্বশর্ত।" : "Submitting an initial request does not mean a matter has been accepted or mediation has commenced. Applicable directions, eligibility review and the required mutual written consent are prerequisites."}</p>
      <h2>{bn ? "অনুমোদিত নথি ও তৃতীয় পক্ষের লিংক" : "Approved documents and external links"}</h2><p>{bn ? "প্রযোজ্য আইন, বাংলাদেশ ব্যাংকের নির্দেশনা এবং কোম্পানির অনুমোদিত ADR Rules এই সাধারণ বর্ণনার চেয়ে অগ্রাধিকার পাবে। তৃতীয় পক্ষের ওয়েবসাইট তাদের নিজস্ব শর্তে পরিচালিত হয়।" : "Applicable law, Bangladesh Bank directions and the company's approved ADR Rules prevail over this general description. External websites are governed by their own terms."}</p>
      <h2>{bn ? "প্রকাশের আগে অনুমোদন" : "Approval before publication"}</h2><p>{bn ? "মেধাস্বত্ব, গ্রহণযোগ্য ব্যবহার, দায়, বিরোধ নিষ্পত্তি, প্রযোজ্য আইন ও jurisdiction-সংক্রান্ত চূড়ান্ত ভাষা কোম্পানির আইনগত টিম অনুমোদন করবে।" : "Final wording on intellectual property, acceptable use, liability, dispute resolution, governing law and jurisdiction must be approved by the company's legal team."}</p>
    </section>
  </div>} />;
}
