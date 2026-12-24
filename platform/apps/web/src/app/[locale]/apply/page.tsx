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
    ? ["ধাপে ধাপে অনলাইন ফরম পূরণ করুন", "তথ্য যাচাই করে নিরাপদে Submit করুন", "সঙ্গে সঙ্গে Reference Number সংগ্রহ করুন"]
    : ["Complete the guided online application", "Review your details and submit securely", "Receive a reference number immediately"];

  const manualSteps = bn
    ? ["One Party বা Multi Party PDF ডাউনলোড করুন", "ফরম পূরণ, স্বাক্ষর ও স্ক্যান করুন", "PDF আপলোড করে Reference Number সংগ্রহ করুন"]
    : ["Download the One Party or Multi Party PDF", "Complete, sign and scan the form", "Upload the PDF and receive a reference number"];

  return (
    <div className={styles.page} lang={locale}>
      <header className={styles.intro}>
        <span className={styles.eyebrow}>MEDIATION / APPLICATION OPTIONS</span>
        <h1>{bn ? "মধ্যস্থতার জন্য আবেদন" : "Apply for Mediation"}</h1>
        <p>
          {bn
            ? "আপনার সুবিধামতো আবেদন পদ্ধতি বেছে নিন। অনলাইনে সরাসরি ফরম পূরণ করতে পারেন, অথবা PDF ডাউনলোড করে পূরণ ও স্বাক্ষর করার পর আপলোড করতে পারেন।"
            : "Choose the application method that works best for you. Complete a guided online form, or download a PDF, complete and sign it, then upload it securely."}
        </p>
      </header>

      <div className={styles.methodGrid}>
        <Link
          className={styles.methodCard}
          href={"/" + locale + "/apply/online"}
          aria-label={bn ? "অনলাইনে আবেদন শুরু করুন" : "Start Online Apply"}
        >
          <div className={styles.methodCardTop}>
            <span className={styles.methodIndex}>01</span>
            <span className={styles.methodBadge}>{bn ? "সরাসরি অনলাইন আবেদন" : "Guided online form"}</span>
          </div>
          <h2>{bn ? "Online Apply" : "Online Apply"}</h2>
          <p>
            {bn
              ? "ওয়েবসাইটে ধাপে ধাপে প্রয়োজনীয় তথ্য লিখে আবেদন জমা দিন। কোনো PDF ডাউনলোড বা স্ক্যান করার প্রয়োজন নেই।"
              : "Complete and submit your application directly on the website. No PDF download, printing or scanning is required."}
          </p>
          <ol className={styles.methodSteps}>
            {onlineSteps.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <span className={styles.methodCta}>
            <span>{bn ? "অনলাইন আবেদন শুরু করুন" : "Start Online Application"}</span>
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
            <span className={styles.methodBadge}>{bn ? "PDF ফরম ও আপলোড" : "PDF form & upload"}</span>
          </div>
          <h2>{bn ? "Manual Apply" : "Manual Apply"}</h2>
          <p>
            {bn
              ? "অফিশিয়াল PDF ফরম ডাউনলোড করে অফলাইনে পূরণ ও স্বাক্ষর করুন। এরপর পূরণ করা PDF আপলোড করে আবেদন জমা দিন।"
              : "Download the official PDF form, complete and sign it offline, then upload the completed document to submit your application."}
          </p>
          <ol className={styles.methodSteps}>
            {manualSteps.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <span className={styles.methodCta}>
            <span>{bn ? "ম্যানুয়াল আবেদনের নিয়ম দেখুন" : "View Manual Application Instructions"}</span>
            <span aria-hidden="true">↗</span>
          </span>
        </Link>
      </div>

      <aside className={styles.commonNote}>
        <strong>{bn ? "কোন পদ্ধতিটি বেছে নেবেন?" : "Which method should you choose?"}</strong>{" "}
        {bn
          ? "ওয়েবসাইটে সরাসরি তথ্য দিতে চাইলে Online Apply বেছে নিন। PDF ফরম প্রিন্ট করে বা অফলাইনে পূরণ করতে চাইলে Manual Apply বেছে নিন। উভয় পদ্ধতিতে আবেদন জমা হলে একটি Reference Number দেওয়া হবে।"
          : "Choose Online Apply to enter your details directly on the website. Choose Manual Apply if you prefer to complete a PDF form offline. Both methods issue a reference number after successful submission."}
      </aside>

      <aside className={styles.legalNote}>
        <strong>{bn ? "অনুগ্রহ করে মনে রাখুন:" : "Please note:"}</strong>{" "}
        {bn
          ? "এটি মধ্যস্থতার প্রাথমিক আবেদন। সব পক্ষ এবং LLCA লিখিতভাবে সম্মত না হওয়া পর্যন্ত মধ্যস্থতা শুরু হয় না। আবেদন জমা দেওয়ার কারণে কোনো আদালতের তারিখ, নিলাম বা আইনগত সময়সীমা স্থগিত হয় না।"
          : "This is an initial request for mediation. Mediation does not commence unless all parties and LLCA agree in writing. Submitting an application does not suspend any court date, auction or legal limitation period."}
      </aside>
    </div>
  );
}
