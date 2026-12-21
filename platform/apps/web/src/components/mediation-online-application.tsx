"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import type { Locale } from "@/lib/locale";
import styles from "./mediation-online-application.module.css";

type LanguageText = { en: string; bn: string };
type AnswerValue = string | boolean | string[];
type Answers = Record<string, AnswerValue>;
type Choice = { value: string; en: string; bn: string };
type FieldKind = "text" | "tel" | "email" | "date" | "select" | "textarea" | "radio" | "checks" | "check";
type Field = {
  id: string; label: LanguageText; kind: FieldKind; required?: boolean; full?: boolean;
  max?: number; hint?: LanguageText; options?: Choice[]; visible?: (answers: Answers) => boolean;
};

const tx = (en: string, bn: string): LanguageText => ({ en, bn });
const ch = (value: string, en: string, bn: string): Choice => ({ value, en, bn });
const entityTypes = ["business", "bank", "government", "other"];

const steps = [
  { title: tx("Parties", "পক্ষসমূহ"), note: tx("Start with your own details, then add everyone else involved in the dispute.", "প্রথমে নিজের তথ্য দিন, তারপর বিরোধের অন্য পক্ষগুলোর তথ্য দিন।") },
  { title: tx("Dispute", "বিরোধ"), note: tx("Keep it short and neutral. Each party can explain its position later. Do not enter bank account, card, NID or passport numbers.", "সংক্ষেপে ও নিরপেক্ষভাবে লিখুন। প্রতিটি পক্ষ পরে নিজের বক্তব্য জানাতে পারবে। ব্যাংক হিসাব, কার্ড, এনআইডি বা পাসপোর্ট নম্বর লিখবেন না।") },
  { title: tx("Proceedings", "মামলা ও কার্যক্রম"), note: tx("Tell us about any case, auction or notice on the same matter.", "একই বিষয়ে কোনো মামলা, নিলাম বা নোটিশ থাকলে জানান।") },
  { title: tx("Mediation", "মধ্যস্থতা"), note: tx("Tell us how and when you would like the mediation to take place.", "কীভাবে ও কখন মধ্যস্থতা চান, জানান।") },
  { title: tx("Review", "যাচাই ও জমা"), note: tx("Check your answers before you submit.", "জমা দেওয়ার আগে উত্তরগুলো দেখে নিন।") },
];

const disputeFields: Field[] = [
  { id: "kind", kind: "radio", label: tx("What is the nature of the dispute?", "বিরোধটি কী ধরনের?"), required: true, full: true, options: [
    ch("bizbank", "Business and bank or finance company", "ব্যবসা ও ব্যাংক বা ফাইন্যান্স কোম্পানি"),
    ch("personbank", "Individual and bank or finance company", "ব্যক্তি ও ব্যাংক বা ফাইন্যান্স কোম্পানি"),
    ch("b2b", "Business and business", "ব্যবসা ও ব্যবসা"),
    ch("p2p", "Individual and individual", "ব্যক্তি ও ব্যক্তি"),
    ch("b2g", "Business and government", "ব্যবসা ও সরকার"),
    ch("other", "Something else", "অন্য কিছু"),
  ] },
  { id: "loantype", kind: "select", label: tx("Type of loan", "ঋণের ধরন"), visible: (a) => ["bizbank", "personbank"].includes(String(a.kind ?? "")), options: [
    ch("term", "Term or project loan", "মেয়াদি বা প্রকল্প ঋণ"), ch("working", "Working capital, CC or overdraft", "চলতি মূলধন, সিসি বা ওভারড্রাফট"),
    ch("trade", "LC, import or export finance", "এলসি, আমদানি বা রপ্তানি অর্থায়ন"), ch("workorder", "Loan against a work order", "কার্যাদেশের বিপরীতে ঋণ"),
    ch("home", "Home loan", "গৃহঋণ"), ch("personal", "Personal, car or card loan", "ব্যক্তিগত, গাড়ি বা কার্ড ঋণ"), ch("other", "Other", "অন্যান্য"),
  ] },
  { id: "branch", kind: "text", label: tx("Bank branch", "ব্যাংকের শাখা"), visible: (a) => ["bizbank", "personbank"].includes(String(a.kind ?? "")) },
  { id: "want", kind: "checks", label: tx("What would you like to discuss?", "কী নিয়ে আলোচনা করতে চান?"), full: true, visible: (a) => ["bizbank", "personbank"].includes(String(a.kind ?? "")), options: [
    ch("resched", "Rescheduling or restructuring", "পুনঃতফসিল বা পুনর্গঠন"), ch("exit", "One-time settlement", "এককালীন নিষ্পত্তি"),
    ch("interest", "Interest or account balance", "সুদ বা হিসাবের স্থিতি"), ch("security", "Mortgage, guarantee or cheque", "বন্ধক, গ্যারান্টি বা চেক"),
  ] },
  { id: "nature", kind: "textarea", label: tx("Describe the dispute", "বিরোধের বিবরণ"), required: true, full: true, max: 3000 },
  { id: "cur", kind: "select", label: tx("Currency", "মুদ্রা"), options: [
    ch("BDT", "BDT (Taka)", "বিডিটি (টাকা)"), ch("USD", "USD", "ইউএসডি"), ch("other", "Other (state it with the amount)", "অন্য (পরিমাণের সঙ্গে লিখুন)"),
  ] },
  { id: "amount", kind: "text", label: tx("Amount in dispute, with any counterclaim", "বিরোধের অর্থের পরিমাণ, পাল্টা দাবিসহ"), hint: tx("An estimate is fine.", "আনুমানিক পরিমাণ দিলেও চলবে।"), max: 120 },
  { id: "more", kind: "textarea", label: tx("Anything else LLCA should know", "এলএলসিএর আরও যা জানা দরকার"), full: true, max: 2000 },
];

const proceedingFields: Field[] = [
  { id: "proc", kind: "checks", label: tx("What is already under way?", "ইতিমধ্যে কী কী চলছে?"), required: true, full: true, hint: tx("Choose all that apply.", "প্রযোজ্য সবগুলো বেছে নিন।"), options: [
    ch("none", "Nothing yet", "এখনো কিছু হয়নি"), ch("notice", "Demand letter or legal notice", "তাগাদাপত্র বা আইনি নোটিশ"),
    ch("artha", "Artha Rin (Money Loan) suit", "অর্থঋণ মামলা"), ch("exec", "Execution case after a decree", "ডিক্রির পর জারি মামলা"),
    ch("auction", "Auction of mortgaged property", "বন্ধকি সম্পত্তির নিলাম"), ch("cheque", "Cheque case (NI Act, section 138)", "চেকের মামলা (এনআই অ্যাক্ট, ধারা ১৩৮)"),
    ch("appeal", "Appeal, revision or writ", "আপিল, রিভিশন বা রিট"), ch("court", "Other court case in Bangladesh", "বাংলাদেশে অন্য মামলা"),
    ch("abroad", "Court case outside Bangladesh", "বাংলাদেশের বাইরে মামলা"), ch("arb", "Arbitration in Bangladesh", "বাংলাদেশে সালিশি কার্যক্রম"),
    ch("arbabroad", "Arbitration outside Bangladesh", "বাংলাদেশের বাইরে সালিশি কার্যক্রম"),
  ] },
  { id: "caseno", kind: "textarea", label: tx("Case numbers and courts or tribunals", "মামলা নম্বর ও আদালত বা ট্রাইব্যুনাল"), full: true, max: 1500, visible: (a) => Array.isArray(a.proc) && a.proc.some((v) => v !== "none") },
  { id: "nextdate", kind: "date", label: tx("Next hearing, auction or deadline", "পরবর্তী শুনানি, নিলাম বা শেষ তারিখ"), visible: (a) => Array.isArray(a.proc) && a.proc.some((v) => v !== "none") },
  { id: "nextwhat", kind: "text", label: tx("What happens on that date?", "ওই তারিখে কী আছে?"), visible: (a) => Array.isArray(a.proc) && a.proc.some((v) => v !== "none") },
];

const mediationFields: Field[] = [
  { id: "agree", kind: "radio", label: tx("Have the other parties agreed to mediate at LLCA?", "অন্য পক্ষগুলো কি এলএলসিএতে মধ্যস্থতায় রাজি?"), required: true, full: true, options: [
    ch("yes", "Yes, everyone has agreed", "হ্যাঁ, সবাই রাজি"), ch("self", "Not yet. I will ask them myself", "এখনো নয়। আমি নিজে তাদের বলব"),
    ch("llca", "Not yet. I want LLCA to contact them", "এখনো নয়। আমি চাই এলএলসিএ তাদের সঙ্গে যোগাযোগ করুক"),
  ] },
  { id: "share", kind: "check", label: tx("LLCA may tell the other parties my name and that I have asked for mediation on this dispute.", "এলএলসিএ অন্য পক্ষগুলোকে আমার নাম এবং এই বিরোধে আমার মধ্যস্থতা চাওয়ার কথা জানাতে পারবে।"), required: true, full: true, visible: (a) => a.agree === "llca" },
  { id: "mediator", kind: "radio", label: tx("Mediator", "মধ্যস্থতাকারী"), required: true, full: true, options: [
    ch("agreed", "The parties have agreed on a mediator", "পক্ষগুলো মধ্যস্থতাকারী ঠিক করেছে"), ch("open", "The parties have not agreed yet", "পক্ষগুলো এখনো ঠিক করেনি"),
    ch("appoint", "I ask LLCA to appoint a mediator", "এলএলসিএ মধ্যস্থতাকারী নিয়োগ করুক"),
  ] },
  { id: "medname", kind: "text", label: tx("Mediator names, in order of preference", "পছন্দের ক্রমে মধ্যস্থতাকারীর নাম"), required: true, full: true, visible: (a) => a.mediator === "agreed" },
  { id: "manner", kind: "select", label: tx("How should it be held?", "কীভাবে হবে?"), required: true, options: [
    ch("person", "In person", "সরাসরি উপস্থিত থেকে"), ch("online", "Online", "অনলাইনে"), ch("hybrid", "Hybrid", "আংশিক অনলাইনে"),
  ] },
  { id: "hybrid", kind: "text", label: tx("Who will join online?", "কে অনলাইনে যোগ দেবেন?"), visible: (a) => a.manner === "hybrid" },
  { id: "language", kind: "select", label: tx("Language of mediation", "মধ্যস্থতার ভাষা"), required: true, options: [
    ch("bn", "Bangla", "বাংলা"), ch("en", "English", "ইংরেজি"), ch("both", "Bangla and English", "বাংলা ও ইংরেজি"), ch("other", "Other", "অন্য"),
  ] },
  { id: "langother", kind: "text", label: tx("Which language?", "কোন ভাষা?"), required: true, visible: (a) => a.language === "other" },
  { id: "days", kind: "select", label: tx("Expected length", "সম্ভাব্য সময়"), options: [
    ch("half", "Half a day", "আধা দিন"), ch("1", "1 day", "১ দিন"), ch("2", "2 days", "২ দিন"), ch("3", "3 days or more", "৩ দিন বা বেশি"), ch("tbc", "Not sure", "নিশ্চিত নই"),
  ] },
  { id: "date1", kind: "date", label: tx("Preferred date", "পছন্দের তারিখ"), hint: tx("Leave blank if not agreed yet.", "এখনো ঠিক না হলে খালি রাখুন।") },
  { id: "dates", kind: "text", label: tx("Other dates that work", "অন্য সুবিধাজনক তারিখ"), hint: tx("For example: any Sunday in March", "যেমন: মার্চের যেকোনো রবিবার") },
  { id: "time", kind: "select", label: tx("Start time", "শুরুর সময়"), options: [
    ch("am", "Morning", "সকাল"), ch("pm", "Afternoon", "বিকেল"), ch("any", "No preference", "যেকোনো সময়"),
  ] },
  { id: "other", kind: "textarea", label: tx("Other needs, such as an interpreter or step-free access", "অন্য প্রয়োজন, যেমন দোভাষী বা সিঁড়ি ছাড়া প্রবেশের ব্যবস্থা"), full: true, max: 1000 },
];

const declarationFields: Field[] = [
  { id: "d1", kind: "check", label: tx("The information is true to the best of my knowledge, and I am the requesting party or authorised to act for it.", "আমার জানামতে তথ্যগুলো সঠিক এবং আমি আবেদনকারী বা তাঁর পক্ষে কাজ করার অনুমতিপ্রাপ্ত।"), required: true, full: true },
  { id: "d2", kind: "check", label: tx("I understand this is only a request. Mediation starts when all parties and LLCA agree in writing, and this form does not stop or extend any court date, auction or limitation period.", "আমি বুঝি, এটি শুধু একটি আবেদন। সব পক্ষ ও এলএলসিএ লিখিতভাবে সম্মত হলে তবেই মধ্যস্থতা শুরু হয়। এই ফরম জমা দিলে আদালতের তারিখ, নিলাম বা তামাদির সময়সীমা থামে না বা বাড়ে না।"), required: true, full: true },
  { id: "d3", kind: "check", label: tx("LLCA may use this information to assess my request, check for conflicts of interest and contact me.", "আবেদন যাচাই, স্বার্থের সংঘাত পরীক্ষা ও আমার সঙ্গে যোগাযোগের জন্য এলএলসিএ এই তথ্য ব্যবহার করতে পারবে।"), required: true, full: true },
  { id: "sign", kind: "text", label: tx("Type your full name to sign", "স্বাক্ষর হিসেবে পূর্ণ নাম লিখুন"), required: true },
];

const partyKeys = ["type", "name", "person", "country", "parent", "phone", "email", "address", "firm", "counsel"];
const stepFields: Field[][] = [[], disputeFields, proceedingFields, mediationFields, declarationFields];

function partyName(index: number, bn: boolean): string {
  const letters = bn ? ["ক", "খ", "গ", "ঘ", "ঙ", "চ"] : ["A", "B", "C", "D", "E", "F"];
  return (bn ? "পক্ষ " : "Party ") + letters[index] + (index === 0 ? (bn ? " (আপনি, আবেদনকারী)" : " (you, the requesting party)") : "");
}
function makePartyFields(index: number): Field[] {
  const prefix = "p" + index + "_";
  const entity = (a: Answers) => entityTypes.includes(String(a[prefix + "type"] ?? ""));
  return [
    { id: prefix + "type", kind: "select", label: tx("Type of party", "পক্ষের ধরন"), required: true, options: [
      ch("person", "Individual", "ব্যক্তি"), ch("business", "Business or company", "ব্যবসা বা কোম্পানি"),
      ch("bank", "Bank or finance company", "ব্যাংক বা ফাইন্যান্স কোম্পানি"),
      ch("government", "Government body", "সরকারি প্রতিষ্ঠান"), ch("other", "Other organisation", "অন্য প্রতিষ্ঠান"),
    ] },
    { id: prefix + "name", kind: "text", label: tx("Full name or registered name", "পূর্ণ নাম বা নিবন্ধিত নাম"), required: true, max: 190 },
    { id: prefix + "person", kind: "text", label: tx("Contact person and position", "যোগাযোগের ব্যক্তি ও পদবি"), visible: entity },
    { id: prefix + "country", kind: "text", label: tx("Nationality or country of registration", "জাতীয়তা বা নিবন্ধনের দেশ") },
    { id: prefix + "parent", kind: "text", label: tx("Country of parent company or head office", "মূল কোম্পানি বা প্রধান কার্যালয়ের দেশ"), visible: entity },
    { id: prefix + "phone", kind: "tel", label: tx("Phone number", "ফোন নম্বর"), required: index === 0, max: 40 },
    { id: prefix + "email", kind: "email", label: tx("Email address", "ইমেইল"), max: 190 },
    { id: prefix + "address", kind: "text", label: tx("Mailing address", "ডাক ঠিকানা"), full: true, max: 300 },
    { id: prefix + "firm", kind: "text", label: tx("Law firm or representative", "আইনি প্রতিষ্ঠান বা প্রতিনিধি"), max: 190 },
    { id: prefix + "counsel", kind: "text", label: tx("Name of lead lawyer", "প্রধান আইনজীবীর নাম"), max: 190 },
  ];
}
function hasValue(value: AnswerValue | undefined): boolean {
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "boolean") return value;
  return String(value ?? "").trim().length > 0;
}

export default function MediationOnlineApplication({ locale }: { locale: Locale }) {
  const [language, setLanguage] = useState<"en" | "bn">(locale === "bn" ? "bn" : "en");
  const [step, setStep] = useState(0);
  const [partyCount, setPartyCount] = useState(2);
  const [answers, setAnswers] = useState<Answers>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [reference, setReference] = useState("");
  const [completed, setCompleted] = useState(false);
  const bn = language === "bn";
  const currentPartyFields = Array.from({ length: partyCount }, (_, index) => makePartyFields(index));
  const currentFields = step === 0
    ? currentPartyFields.flat().filter((field) => !field.visible || field.visible(answers))
    : stepFields[step].filter((field) => !field.visible || field.visible(answers));

  function updateAnswer(id: string, value: AnswerValue) {
    setAnswers((current) => ({ ...current, [id]: value }));
    setErrors((current) => {
      if (!(id in current)) return current;
      const next = { ...current }; delete next[id]; return next;
    });
    setFailure("");
  }

  function validateCurrentStep(): boolean {
    const nextErrors: Record<string, string> = {};
    currentFields.forEach((field) => {
      const value = answers[field.id];
      if (field.required && !hasValue(value)) {
        nextErrors[field.id] = bn ? "এই ঘরটি পূরণ করুন বা একটি উত্তর বেছে নিন।" : "Please complete this field.";
      } else if (field.kind === "email" && hasValue(value) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) {
        nextErrors[field.id] = bn ? "সঠিক ইমেইল ঠিকানা লিখুন।" : "Enter a valid email address.";
      } else if (field.kind === "tel" && hasValue(value) && (String(value).match(/[0-9০-৯]/g) ?? []).length < 7) {
        nextErrors[field.id] = bn ? "অন্তত ৭ সংখ্যার ফোন নম্বর লিখুন।" : "Enter a phone number with at least 7 digits.";
      }
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const first = Object.keys(nextErrors)[0];
      window.setTimeout(() => document.getElementById("llca-" + first)?.focus(), 0);
      return false;
    }
    return true;
  }

  function chooseCheck(id: string, option: string, checked: boolean) {
    const existing = Array.isArray(answers[id]) ? [...answers[id] as string[]] : [];
    const next = checked ? [...existing.filter((item) => item !== option), option] : existing.filter((item) => item !== option);
    if (id === "proc" && option === "none" && checked) { updateAnswer(id, ["none"]); return; }
    if (id === "proc" && option !== "none" && checked) { updateAnswer(id, next.filter((item) => item !== "none")); return; }
    updateAnswer(id, next);
  }

  function addParty() { if (partyCount < 6) setPartyCount((count) => count + 1); }
  function removeParty(index: number) {
    setAnswers((current) => {
      const next = { ...current };
      for (let target = index; target < 5; target++) {
        partyKeys.forEach((key) => {
          const from = "p" + (target + 1) + "_" + key;
          const to = "p" + target + "_" + key;
          if (current[from] !== undefined) next[to] = current[from]; else delete next[to];
        });
      }
      partyKeys.forEach((key) => delete next["p5_" + key]);
      return next;
    });
    setPartyCount((count) => Math.max(2, count - 1));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || completed || !validateCurrentStep()) return;
    if (step < 4) { setStep((value) => value + 1); setErrors({}); return; }

    if (answers.agree === "llca") {
      for (let index = 1; index < partyCount; index++) {
        if (!hasValue(answers["p" + index + "_phone"]) && !hasValue(answers["p" + index + "_email"])) {
          setStep(0);
          setErrors({ ["p" + index + "_phone"]: bn ? "এলএলসিএকে যোগাযোগ করতে বললে ফোন বা ইমেইল দিতে হবে।" : "Provide a phone number or email if LLCA is asked to contact this party." });
          window.setTimeout(() => document.getElementById("llca-p" + index + "_phone")?.focus(), 0);
          return;
        }
      }
    }

    setBusy(true); setFailure("");
    try {
      const summary = "Mediation request: " + String(answers.p0_name ?? "") + " / " + String(answers.nature ?? "");
      const response = await fetch("/api/v1/public/online-mediation-applications", {
        method: "POST", credentials: "same-origin",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ submittedAt: new Date().toISOString(), language, answers, summary, website }),
      });
      const result = await response.json().catch(() => ({})) as {
        message?: string; data?: { reference?: string; status?: string }; errors?: Record<string, string[]>;
      };
      if (!response.ok) {
        const message = result.errors ? Object.values(result.errors).flat().join(" ") : result.message;
        throw new Error(message || (bn ? "আবেদন জমা দেওয়া যায়নি।" : "The application could not be submitted."));
      }
      if (!result.data?.reference) throw new Error(bn ? "রেফারেন্স নম্বর পাওয়া যায়নি।" : "The server did not return a reference number.");
      setReference(result.data.reference); setCompleted(true);
    } catch (caught) {
      setFailure(caught instanceof Error ? caught.message : (bn ? "নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।" : "A network error occurred. Please try again."));
    } finally { setBusy(false); }
  }

  function fieldValue(field: Field): string {
    const value = answers[field.id];
    if (field.kind === "check") return value === true ? (bn ? "হ্যাঁ" : "Yes") : "";
    if (Array.isArray(value)) return value.map((item) => field.options?.find((choice) => choice.value === item)?.[language] ?? item).join(", ");
    if (field.options) return field.options.find((choice) => choice.value === value)?.[language] ?? String(value ?? "");
    return String(value ?? "");
  }

  function renderField(field: Field): ReactNode {
    const error = errors[field.id];
    const label = field.label[language];
    const helpId = field.id + "-help";
    const labelled = <>{label}{field.required ? <span className={styles.required}> *</span> : <span className={styles.optional}> ({bn ? "ঐচ্ছিক" : "optional"})</span>}</>;
    const fieldClass = [styles.field, field.full ? styles.full : "", error ? styles.invalid : ""].filter(Boolean).join(" ");
    return (
      <div key={field.id} className={fieldClass}>
        {field.kind !== "check" && field.kind !== "radio" && field.kind !== "checks" && (
          <label className={styles.label} htmlFor={"llca-" + field.id}>{labelled}</label>
        )}
        {field.hint && <p id={helpId} className={styles.hint}>{field.hint[language]}</p>}
        {field.kind === "textarea" ? (
          <textarea id={"llca-" + field.id} value={String(answers[field.id] ?? "")} maxLength={field.max ?? 3000} onChange={(event) => updateAnswer(field.id, event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? field.id + "-error" : field.hint ? helpId : undefined} />
        ) : field.kind === "select" ? (
          <select id={"llca-" + field.id} value={String(answers[field.id] ?? "")} onChange={(event) => updateAnswer(field.id, event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? field.id + "-error" : field.hint ? helpId : undefined}>
            <option value="">{bn ? "একটি বেছে নিন" : "Choose one"}</option>
            {(field.options ?? []).map((option) => <option key={option.value} value={option.value}>{option[language]}</option>)}
          </select>
        ) : field.kind === "radio" || field.kind === "checks" ? (
          <fieldset id={"llca-" + field.id} tabIndex={-1} className={styles.choices} aria-invalid={Boolean(error)} aria-describedby={error ? field.id + "-error" : field.hint ? helpId : undefined}>
            <legend className={styles.label}>{labelled}</legend>
            {(field.options ?? []).map((option) => field.kind === "radio" ? (
              <label className={styles.choice} key={option.value}><input type="radio" name={field.id} value={option.value} checked={answers[field.id] === option.value} onChange={() => updateAnswer(field.id, option.value)} /><span>{option[language]}</span></label>
            ) : (
              <label className={styles.choice} key={option.value}><input type="checkbox" value={option.value} checked={Array.isArray(answers[field.id]) && (answers[field.id] as string[]).includes(option.value)} onChange={(event) => chooseCheck(field.id, option.value, event.target.checked)} /><span>{option[language]}</span></label>
            ))}
          </fieldset>
        ) : field.kind === "check" ? (
          <label className={styles.choice}><input id={"llca-" + field.id} type="checkbox" checked={answers[field.id] === true} onChange={(event) => updateAnswer(field.id, event.target.checked)} aria-invalid={Boolean(error)} /><span>{labelled}</span></label>
        ) : (
          <input id={"llca-" + field.id} type={field.kind} value={String(answers[field.id] ?? "")} maxLength={field.max ?? (field.kind === "email" ? 190 : 300)} onChange={(event) => updateAnswer(field.id, event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? field.id + "-error" : field.hint ? helpId : undefined} />
        )}
        {error && <p id={field.id + "-error"} className={styles.error} role="alert">{error}</p>}
      </div>
    );
  }

  function reviewSection(title: string, index: number, fields: Field[]): ReactNode {
    const visibleFields = fields.filter((field) => (!field.visible || field.visible(answers)) && fieldValue(field));
    return (
      <section className={styles.reviewSection} key={title}>
        <h4><span>{title}</span>{!completed && <button type="button" className={styles.textButton} onClick={() => { setStep(index); setErrors({}); setFailure(""); }}>{bn ? "সংশোধন" : "Edit"}</button>}</h4>
        <dl>{visibleFields.map((field) => <div key={field.id}><dt>{field.label[language]}</dt><dd>{fieldValue(field)}</dd></div>)}</dl>
      </section>
    );
  }

  const review: ReactNode = (
    <div className={styles.review}>
      {currentPartyFields.map((fields, index) => reviewSection(partyName(index, bn), 0, fields))}
      {reviewSection(steps[1].title[language], 1, disputeFields)}
      {reviewSection(steps[2].title[language], 2, proceedingFields)}
      {reviewSection(steps[3].title[language], 3, mediationFields)}
    </div>
  );

  return (
    <section className={styles.root} lang={language}>
      <div className={styles.heading}>
        <div><span className={styles.eyebrow}>LLCA / MEDIATION INTAKE</span>
          <h2>{bn ? "মধ্যস্থতার আবেদন ফরম" : "Mediation Request Form"}</h2>
          <p>{bn ? "আদালতের বাইরে বিরোধ মেটাতে Lobbying and the Law Center for Mediation (LLCA)-এ অনলাইনে আবেদন করুন। একটি আবেদনে দুই থেকে ছয়টি পক্ষের তথ্য দেওয়া যাবে।" : "Ask the Lobbying and the Law Center for Mediation (LLCA) to help settle a dispute outside court. Two to six parties can be named in one online request."}</p>
        </div>
        <div className={styles.languageSwitch} role="group" aria-label="Language / ভাষা">
          <button type="button" className={`button button-outline button-small header-language-button ${styles.languageButton}`} aria-pressed={!bn} onClick={() => setLanguage("en")}>English</button>
          <button type="button" className={`button button-outline button-small header-language-button ${styles.languageButton}`} aria-pressed={bn} onClick={() => setLanguage("bn")}>বাংলা</button>
        </div>
      </div>

      <ol className={styles.progress}>
        {steps.map((item, index) => <li key={item.title.en} className={index === step && !completed ? styles.current : index < step || completed ? styles.done : ""}>
          <span>{bn ? ["১", "২", "৩", "৪", "৫"][index] : index + 1}</span><span>{item.title[language]}</span>
        </li>)}
      </ol>

      <form className={styles.card} onSubmit={submit} noValidate>
        <div className={styles.honeypot} aria-hidden="true"><label>Website <input type="text" value={website} onChange={(event) => setWebsite(event.target.value)} tabIndex={-1} autoComplete="off" /></label></div>
        {completed ? (
          <>
            <h3 tabIndex={-1}>{bn ? "আপনার আবেদন গ্রহণ করা হয়েছে" : "Your request has been received"}</h3>
            <p className={styles.note}>{bn ? "এলএলসিএ প্রাথমিকভাবে আবেদনটি পর্যালোচনা করে আপনার সঙ্গে যোগাযোগ করবে। রেফারেন্স নম্বরটি সংরক্ষণ করুন।" : "LLCA will review the request and contact you. Please keep the reference number for your records."}</p>
            <div className={styles.reference}>{bn ? "রেফারেন্স নম্বর: " : "Reference number: "}<strong>{reference}</strong></div>
            <div className={styles.actions}><button className={styles.primaryButton} type="button" onClick={() => window.print()}>{bn ? "PDF হিসেবে সেভ / প্রিন্ট" : "Save as PDF / Print"}</button></div>
            {review}
            <div className={styles.reviewSection}><dl>{declarationFields.map((field) => fieldValue(field) ? <div key={field.id}><dt>{field.label[language]}</dt><dd>{fieldValue(field)}</dd></div> : null)}</dl></div>
          </>
        ) : (
          <>
            <h3 tabIndex={-1}>{steps[step].title[language]}</h3>
            <p className={styles.note}>{steps[step].note[language]}</p>
            {failure && <p className={styles.alert} role="alert">{failure}</p>}
            {step === 0 ? (
              <>
                {currentPartyFields.map((fields, index) => <section className={styles.party} key={index}>
                  <header><h4>{partyName(index, bn)}</h4>{index > 1 && <button type="button" className={styles.textButton} onClick={() => removeParty(index)}>{bn ? "বাদ দিন" : "Remove"}</button>}</header>
                  <div className={styles.grid}>{fields.filter((field) => !field.visible || field.visible(answers)).map(renderField)}</div>
                </section>)}
                {partyCount < 6 && <div className={styles.addParty}><button type="button" className={styles.textButton} onClick={addParty}>+ {bn ? "আরেকটি পক্ষ যোগ করুন" : "Add another party"}</button></div>}
              </>
            ) : (
              <>
                {step === 4 && review}
                <div className={styles.grid}>{currentFields.map(renderField)}</div>
              </>
            )}
            <div className={styles.actions}>
              {step > 0 ? <button type="button" className={styles.secondaryButton} onClick={() => { setStep((value) => value - 1); setErrors({}); setFailure(""); }}>{bn ? "পেছনে" : "Back"}</button> : <span />}
              <button type="submit" className={styles.primaryButton} disabled={busy}>{busy ? (bn ? "জমা হচ্ছে…" : "Submitting…") : step < 4 ? (bn ? "পরের ধাপ" : "Continue") : (bn ? "আবেদন জমা দিন" : "Submit request")}</button>
            </div>
          </>
        )}
      </form>

      <p className={styles.foot}>{bn
        ? "এলএলসিএ হলো Lobbying and the Law (Bangladesh) Company Limited-এর মধ্যস্থতা কেন্দ্র। এটি একটি প্রাথমিক আবেদন; সব পক্ষ ও এলএলসিএ লিখিতভাবে সম্মত না হওয়া পর্যন্ত মধ্যস্থতা শুরু হয় না।"
        : "LLCA is the mediation centre of Lobbying and the Law (Bangladesh) Company Limited. This is an initial request only; mediation does not commence unless all parties and LLCA agree in writing."}</p>
    </section>
  );
}
