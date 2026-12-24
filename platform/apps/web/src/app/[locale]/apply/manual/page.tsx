import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import MediationApplicationDownloads from "@/components/mediation-application-downloads";
import MediationApplicationUpload from "@/components/mediation-application-upload";
import styles from "../apply.module.css";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function ManualApplyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const bn = locale === "bn";

  const steps = bn
    ? [
        ["সঠিক PDF ফরম নির্বাচন করুন", "একজন আবেদনকারী নিজের পক্ষ থেকে আবেদন করলে One Party Form এবং দুই বা ততোধিক আবেদনকারী যৌথভাবে আবেদন করলে Multi Party Form ব্যবহার করুন।"],
        ["ফরমটি সম্পূর্ণ পূরণ করুন", "প্রযোজ্য সব তথ্য পরিষ্কারভাবে লিখুন। কোনো অংশ আপনার ক্ষেত্রে প্রযোজ্য না হলে ফরমে দেওয়া নির্দেশনা অনুসরণ করুন।"],
        ["স্বাক্ষর ও সিল দিন", "আবেদনকারী বা অনুমোদিত প্রতিনিধির প্রয়োজনীয় স্বাক্ষর দিন। প্রতিষ্ঠান আবেদন করলে প্রযোজ্য ক্ষেত্রে প্রতিষ্ঠানের সিল যুক্ত করুন।"],
        ["একটি পরিষ্কার PDF তৈরি করুন", "সম্পূর্ণ ফরম স্ক্যান করে একটি পাঠযোগ্য PDF ফাইল তৈরি করুন। ফাইলের সর্বোচ্চ আকার ২০ MB।"],
        ["PDF আপলোড করে জমা দিন", "নিচের ফরমে PDF-এর ধরন নির্বাচন করে ফাইল আপলোড করুন। জমা দেওয়ার পর Reference Number সংরক্ষণ করুন।"],
      ]
    : [
        ["Choose the correct PDF form", "Use the One Party Form when one applicant is submitting the request, or the Multi Party Form when two or more applicants are applying jointly."],
        ["Complete the form", "Fill in all relevant information clearly. Follow the instructions in the PDF for any section that does not apply to you."],
        ["Sign and stamp where applicable", "Add the required signature of the applicant or authorised representative. Include the organisation's seal where applicable."],
        ["Prepare one clear PDF", "Scan the completed form into a readable PDF file. The maximum file size is 20 MB."],
        ["Upload and submit", "Select the matching application type below and upload the completed PDF. Keep the Reference Number issued after submission."],
      ];

  return (
    <div className={styles.page} lang={locale}>
      <Link className={styles.backLink} href={"/" + locale + "/apply"}>
        <span aria-hidden="true">←</span>
        {bn ? "আবেদনের পদ্ধতি নির্বাচন" : "Back to application options"}
      </Link>

      <header className={styles.intro}>
        <span className={styles.eyebrow}>MEDIATION / MANUAL APPLICATION</span>
        <h1>{bn ? "ম্যানুয়াল আবেদন" : "Manual Application"}</h1>
        <p>
          {bn
            ? "অফিশিয়াল PDF ফরম ডাউনলোড করুন, প্রয়োজনীয় তথ্য পূরণ ও স্বাক্ষর করুন, তারপর পূরণ করা PDF নিরাপদে আপলোড করে আবেদন জমা দিন।"
            : "Download the official PDF form, complete and sign it, then upload the completed document securely to submit your application."}
        </p>
      </header>

      <section className={styles.stepsPanel} aria-labelledby="manual-steps-heading">
        <h2 id="manual-steps-heading">{bn ? "কীভাবে আবেদন করবেন" : "How to apply"}</h2>
        <p>
          {bn
            ? "নিচের ধাপগুলো অনুসরণ করে আপনার আবেদন প্রস্তুত ও জমা দিন।"
            : "Follow these steps to prepare and submit your manual application."}
        </p>
        <ol className={styles.stepsList}>
          {steps.map(([title, description]) => (
            <li key={title}>
              <strong>{title}</strong>
              {description}
            </li>
          ))}
        </ol>
      </section>

      <div className={styles.manualLayout}>
        <section className={styles.downloadPanel} aria-labelledby="manual-download-heading">
          <h2 id="manual-download-heading">{bn ? "আবেদন ফরম ডাউনলোড করুন" : "Download an application form"}</h2>
          <p>
            {bn
              ? "আপনার আবেদনকারীর ধরন অনুযায়ী সঠিক ফরমটি ডাউনলোড করুন।"
              : "Download the form that matches how many applicants are submitting the request together."}
          </p>
          <MediationApplicationDownloads locale={locale} />
          <p className={styles.downloadHelp}>
            {bn
              ? "এক পক্ষের ফরম এবং একাধিক পক্ষের ফরম—দুটিই আলাদা PDF। পূরণ করা ফরম আপলোডের সময় একই ধরন নির্বাচন করুন।"
              : "The One Party and Multi Party forms are separate PDFs. Select the same form type when uploading your completed application."}
          </p>
        </section>

        <div className={styles.uploadColumn}>
          <MediationApplicationUpload locale={locale} />
          <aside className={styles.legalNote}>
            <strong>{bn ? "গুরুত্বপূর্ণ আইনি তথ্য" : "Important legal information"}</strong>{" "}
            {bn
              ? "আবেদন জমা দেওয়া মানেই মধ্যস্থতা শুরু হওয়া নয়। সব পক্ষ এবং LLCA লিখিতভাবে সম্মত না হওয়া পর্যন্ত মধ্যস্থতা শুরু হবে না। আবেদন জমা দেওয়ার কারণে কোনো আদালতের তারিখ, নিলাম বা আইনগত সময়সীমা স্থগিত হয় না।"
              : "Submitting an application does not mean mediation has commenced. Mediation starts only when all parties and LLCA agree in writing. Submission does not suspend any court date, auction or legal limitation period."}
          </aside>
        </div>
      </div>
    </div>
  );
}
