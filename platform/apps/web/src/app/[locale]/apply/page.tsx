import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import styles from "./apply.module.css";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function ApplyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const bn = locale === "bn";

  const onlineSteps = bn
    ? ["অনলাইন ফরমে প্রয়োজনীয় তথ্য লিখুন", "তথ্য যাচাই করে নিরাপদে জমা দিন", "সঙ্গে সঙ্গে Reference Number সংগ্রহ করুন"]
    : ["Enter the required details in the online form", "Review your information and submit securely", "Receive your reference number immediately"];

  const manualSteps = bn
    ? ["One Party বা Multi Party PDF ডাউনলোড করুন", "ফরম পূরণ, স্বাক্ষর ও স্ক্যান করুন", "পূরণ করা PDF আপলোড করে জমা দিন"]
    : ["Download the One Party or Multi Party PDF", "Complete, sign and scan the form", "Upload the completed PDF to submit"];

  return (
    <div className={styles.page} lang={locale}>
      <div className={styles.methodGrid}>
        <Link
          className={styles.methodCard}
          href={"/" + locale + "/apply/online"}
          aria-label={bn ? "অনলাইনে আবেদন শুরু করুন" : "Start Online Apply"}
        >
          <div className={styles.methodCardTop}>
            <span className={styles.methodIndex}>01</span>
            <span className={styles.methodBadge}>{bn ? "ডিজিটাল আবেদন" : "DIGITAL SUBMISSION"}</span>
          </div>
          <div className={styles.methodBody}>
            <h2>Online Apply</h2>
            <p>
              {bn
                ? "ওয়েবসাইটে সরাসরি ধাপে ধাপে তথ্য পূরণ করে আবেদন জমা দিন। প্রিন্ট, স্বাক্ষর বা PDF স্ক্যানের প্রয়োজন নেই।"
                : "Complete and submit your application directly on the website through a guided form. No printing or PDF scanning is required."}
            </p>
            <ol className={styles.methodSteps}>
              {onlineSteps.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </div>
          <span className={styles.methodCta}>
            <span>{bn ? "অনলাইন আবেদন শুরু করুন" : "Start online application"}</span>
            <span aria-hidden="true">↗</span>
          </span>
        </Link>

        <Link
          className={styles.methodCard}
          href={"/" + locale + "/apply/manual"}
          aria-label={bn ? "ম্যানুয়াল আবেদন পদ্ধতি খুলুন" : "Open Manual Apply"}
        >
          <div className={styles.methodCardTop}>
            <span className={styles.methodIndex}>02</span>
            <span className={styles.methodBadge}>{bn ? "PDF ফরম ও আপলোড" : "DOCUMENT-BASED SUBMISSION"}</span>
          </div>
          <div className={styles.methodBody}>
            <h2>Manual Apply</h2>
            <p>
              {bn
                ? "অফিশিয়াল PDF ফরম ডাউনলোড করে অফলাইনে পূরণ ও স্বাক্ষর করুন। এরপর পূরণ করা PDF নিরাপদে আপলোড করুন।"
                : "Download the official PDF form, complete and sign it offline, then upload the completed document securely."}
            </p>
            <ol className={styles.methodSteps}>
              {manualSteps.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </div>
          <span className={styles.methodCta}>
            <span>{bn ? "ম্যানুয়াল আবেদনের নিয়ম দেখুন" : "View manual application instructions"}</span>
            <span aria-hidden="true">↗</span>
          </span>
        </Link>
      </div>

      <aside className={styles.legalNote}>
        <strong>{bn ? "গুরুত্বপূর্ণ তথ্য:" : "Important information:"}</strong>{" "}
        {bn
          ? "এটি মধ্যস্থতার প্রাথমিক আবেদন। সব পক্ষ এবং LLCA লিখিতভাবে সম্মত না হওয়া পর্যন্ত মধ্যস্থতা শুরু হয় না। আবেদন জমা দেওয়ার কারণে কোনো আদালতের তারিখ, নিলাম বা আইনগত সময়সীমা স্থগিত হয় না।"
          : "This is an initial request for mediation. Mediation does not commence unless all parties and LLCA agree in writing. Submitting an application does not suspend any court date, auction or legal limitation period."}
      </aside>
    </div>
  );
}
