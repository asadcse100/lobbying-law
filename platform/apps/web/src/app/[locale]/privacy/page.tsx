import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import ManagedLegalPage from "@/components/managed-legal-page";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <ManagedLegalPage locale={locale} type="privacy_policy" fallback={<div className="inner-page legal-notice-page">
    <section className="inner-hero"><span className="section-index">LEGAL / PRIVACY</span><h1>{bn ? "গোপনীয়তা নোটিশ" : "Privacy notice"}</h1><p>{bn ? "এই পৃষ্ঠাটি প্রকাশের আগে কোম্পানির অনুমোদিত privacy policy ও প্রযোজ্য আইনগত পর্যালোচনা প্রয়োজন।" : "This page is a review draft and requires approval of the company's privacy policy and legal review before publication as a final notice."}</p></section>
    <section className="section-block legal-draft">
      <div className="draft-label">{bn ? "পর্যালোচনাধীন খসড়া" : "DRAFT — REQUIRES APPROVAL"}</div>
      <h2>{bn ? "কোন তথ্য জমা দেবেন" : "Information submitted through this website"}</h2>
      <p>{bn ? "সাধারণ enquiry, fee quotation বা প্রাথমিক ADR অনুরোধে নাম, ইমেইল, ফোন, প্রতিষ্ঠান এবং বিষয়-সংশ্লিষ্ট সংক্ষিপ্ত বিবরণ চাওয়া হতে পারে।" : "General enquiries, fee quotation requests and initial ADR requests may ask for a name, email, phone number, organisation and a short description of the matter."}</p>
      <h2>{bn ? "পেশাগত আবেদন ও পেমেন্টের তথ্য" : "Professional applications and payments"}</h2>
      <p>{bn ? "Partner, Mediator, Advisor এবং M&A আবেদন ফর্মে নাম, প্রতিষ্ঠান, ইমেইল, ফোন, পেশাগত পদবি, অভিজ্ঞতা, দক্ষতার ক্ষেত্র ও আবেদনের বিবরণ সংগ্রহ করা হতে পারে। আবেদন জমা হলে একটি Reference Number তৈরি হয়। ফি পেমেন্টের ক্ষেত্রে Invoice Reference, নির্ধারিত অর্থ, payment provider ও transaction reference যাচাইয়ের জন্য সংরক্ষিত হয়।" : "Partner, Mediator, Advisor and M&A application forms may collect your name, organisation, email, phone, professional title, years of experience, expertise and application statement. A reference number is generated on submission. For fee payments, the invoice reference, billed amount, selected payment provider and transaction reference are recorded for reconciliation and verification."}</p>
      <p>{bn ? "পেমেন্ট aamarPay, SSLCOMMERZ বা bKash-এর মতো নির্বাচিত payment provider-এর মাধ্যমে প্রক্রিয়াকৃত হয়। কার্ড নম্বর, wallet PIN, password বা gateway authentication secret এই ওয়েবসাইটের form-এ চাওয়া হয় না; এসব তথ্য সংশ্লিষ্ট payment provider-এর নিরাপদ checkout-এ দিতে হয়।" : "Payments are processed by the selected payment provider, such as aamarPay, SSLCOMMERZ or bKash. This website does not ask you to enter card numbers, wallet PINs, passwords or gateway authentication secrets into its forms; those credentials, where required, are handled in the provider's checkout."}</p>
      <h2>{bn ? "গোপন তথ্য পাঠাবেন না" : "Do not submit confidential material through public forms"}</h2>
      <p>{bn ? "প্রাথমিক ফর্মে loan account number, NID/passport, bank statement, confidential correspondence বা case documents দেবেন না। প্রয়োজন হলে যাচাইয়ের পর নিরাপদ মাধ্যমে নথি চাওয়া হবে।" : "Do not submit loan account numbers, NID/passport details, bank statements, confidential correspondence or case documents through public forms. Supporting documents, if needed, should be requested through an approved secure channel after verification."}</p>
      <h2>{bn ? "প্রকাশের আগে যে বিষয়গুলো নিশ্চিত করতে হবে" : "Items requiring confirmation before publication"}</h2>
      <p>{bn ? "তথ্য নিয়ন্ত্রক, processing purpose ও lawful basis, service providers/প্রাপক, cross-border transfer, retention period, data-subject rights, privacy contact এবং কার্যকর হওয়ার তারিখ কোম্পানির অনুমোদিত নীতিতে নির্ধারণ করতে হবে।" : "The approved notice must identify the data controller, processing purposes and lawful basis, service providers/recipients (including payment providers), any cross-border transfers, retention periods, data-subject rights, privacy contact and effective date."}</p>
    </section>
  </div>} />;
}
