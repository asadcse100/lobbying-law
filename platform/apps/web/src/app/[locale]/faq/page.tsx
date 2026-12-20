import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedContent from "@/components/published-content";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function FAQPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  const entries = bn ? [
    ["মধ্যস্থতার অনুরোধ জমা দিলে কি প্রক্রিয়া শুরু হয়?","না। প্রাথমিক অনুরোধের পর eligibility, documents, parties এবং conflict screening হবে। প্রযোজ্য নিয়ম অনুযায়ী প্রয়োজনীয় mutual written consent নথিভুক্ত হওয়ার আগে mediation শুরু হবে না।"],
    ["ঋণ আদায় বা সমঝোতার নিশ্চয়তা আছে কি?","না। কোনো recovery, settlement বা নির্দিষ্ট ফলাফলের নিশ্চয়তা দেওয়া হয় না। মধ্যস্থতা হলো পক্ষসমূহের আলোচনার একটি প্রক্রিয়া।"],
    ["কোন নথি জমা দিতে হবে?","প্রাথমিক যাচাইয়ের পর প্রয়োজনীয় নথির checklist জানানো হবে। public form বা সাধারণ email-এ গোপন ব্যাংক নথি, NID বা account number পাঠাবেন না।"],
    ["ফি কীভাবে জানা যাবে?","ফি quote অনুরোধ জমা দিলে approved fee schedule ও case details পর্যালোচনা করে লিখিত quotation জানানো হবে।"],
    ["মধ্যস্থতাকারীর নাম কোথায় পাওয়া যাবে?","যাচাইকৃত ও অনুমোদিত roster প্রকাশের পর Panels & Neutrals পৃষ্ঠায় পাওয়া যাবে।"]
  ] : [
    ["Does submitting a mediation request start the process?","No. The request is followed by eligibility, document, party and conflict screening. Mediation does not commence before the required mutual written consent is recorded under the applicable rules."],
    ["Is loan recovery or settlement guaranteed?","No. No recovery, settlement or specific outcome is guaranteed. Mediation is a process for the parties to explore resolution."],
    ["Which documents should I submit?","A document checklist is shared after initial screening. Do not send confidential bank records, national ID details or account numbers through public forms or ordinary email."],
    ["How do I learn the fees?","Submit a fee quotation request. The approved fee schedule and case details will be reviewed before a written quotation is issued."],
    ["Where can I find mediator names?","Verified and approved roster details will be published on the Panels & Neutrals page when ready."]
  ];
  return <div className="inner-page"><section className="inner-hero"><span className="section-index">LLCA / FAQ</span><h1>{bn ? "প্রায়শই জিজ্ঞাসিত প্রশ্ন" : "Frequently asked questions"}</h1><p>{bn ? "মধ্যস্থতা প্রক্রিয়ার সাধারণ তথ্য। প্রযোজ্য বাংলাদেশ ব্যাংক নির্দেশনা ও অনুমোদিত বিধিমালা সর্বদা প্রাধান্য পাবে।" : "General information about the mediation process. Applicable Bangladesh Bank directions and approved Rules always prevail."}</p></section><section className="section-block"><div className="faq-list">{entries.map(([question,answer],i)=><details className="faq-item" key={question}><summary><span>{String(i+1).padStart(2,"0")}</span><strong>{question}</strong><b>+</b></summary><p>{answer}</p></details>)}</div></section><section className="section-block"><div className="section-heading"><div><span className="section-index">02 / UPDATED ANSWERS</span><h2>{bn ? "অতিরিক্ত প্রশ্ন ও উত্তর" : "Additional questions & answers"}</h2></div><p>{bn ? "Admin Panel-এর CMS থেকে অনুমোদিত FAQ প্রকাশ করা যাবে।" : "Approved additional FAQs can be published from the Admin CMS."}</p></div><PublishedContent locale={locale} type="faq" emptyTitle={bn ? "অতিরিক্ত FAQ প্রকাশিত হয়নি" : "No additional FAQs published"} emptyDescription={bn ? "Admin Panel → CMS & Content থেকে FAQ তৈরি করে Publish করুন।" : "Create and publish FAQ entries from Admin Panel → CMS & Content."} /></section></div>;
}
