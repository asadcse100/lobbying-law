export const locales = ["en", "bn"] as const;
export type Locale = (typeof locales)[number];
export function isLocale(value: string): value is Locale { return (locales as readonly string[]).includes(value); }

export const copy = {
  en: {
    home:"Home", adr:"Mediation", bank:"Bank Recovery Mediation", programmes:"Programmes", about:"About", resources:"Resources", contact:"Contact", apply:"Apply for Mediation", portal:"Case portal",
    eyebrow:"MEDIATION · LEGAL INTELLIGENCE · STRATEGIC ADVISORY", headlineA:"A clearer path", headlineB:"through complex matters.",
    intro:"Independent, structured mediation and specialist advisory services for institutions, businesses and parties seeking practical routes through complex matters.",
    primary:"Apply for Mediation", secondary:"M&A and Capital Advisor", trust:"Bangladesh Bank-listed ADR intermediary institution", trustSub:"Listed under BRPD-2 Circular Letter No. 19 · 29 November 2026",
    programmesTitle:"Three programmes. One institutional platform.", programmesIntro:"Specialist services across dispute resolution, business recovery research and lawful public affairs.",
    processTitle:"A transparent process. Human-led at every decision.", processIntro:"The procedure is governed by applicable directions, approved Rules and the written agreement of the parties.",
    disclaimer:"Mediation is voluntary and depends on the required written consent of the disputing parties. No recovery, settlement or outcome is guaranteed."
  },
  bn: {
    home:"হোম", adr:"মধ্যস্থতা", bank:"ব্যাংক ঋণ পুনরুদ্ধার মধ্যস্থতা", programmes:"কার্যক্রম", about:"আমাদের সম্পর্কে", resources:"রিসোর্স", contact:"যোগাযোগ", apply:"মধ্যস্থতার জন্য আবেদন", portal:"কেস পোর্টাল",
    eyebrow:"মধ্যস্থতা · আইনগত গবেষণা · কৌশলগত পরামর্শ", headlineA:"জটিল বিষয়ে", headlineB:"সমাধানের সুস্পষ্ট পথ।",
    intro:"প্রতিষ্ঠান, ব্যবসা ও সংশ্লিষ্ট পক্ষের জন্য নিরপেক্ষ, কাঠামোবদ্ধ মধ্যস্থতা এবং বিশেষায়িত পরামর্শ সেবা।",
    primary:"মধ্যস্থতার জন্য আবেদন", secondary:"M&A এবং Capital Advisor", trust:"বাংলাদেশ ব্যাংকের তালিকাভুক্ত ADR মধ্যস্থতাকারী প্রতিষ্ঠান", trustSub:"BRPD-2 সার্কুলার লেটার নং ১৯ · ২৯ নভেম্বর ২০২৬",
    programmesTitle:"তিনটি কার্যক্রম। একটি সমন্বিত প্ল্যাটফর্ম।", programmesIntro:"বিরোধ নিষ্পত্তি, ব্যবসা পুনর্গঠন গবেষণা এবং আইনসম্মত জন-সম্পর্ক কার্যক্রমে বিশেষায়িত সেবা।",
    processTitle:"স্বচ্ছ প্রক্রিয়া। প্রতিটি সিদ্ধান্তে মানুষের তত্ত্বাবধান।", processIntro:"প্রযোজ্য নির্দেশনা, অনুমোদিত বিধিমালা এবং পক্ষসমূহের লিখিত সম্মতির ভিত্তিতে প্রক্রিয়া পরিচালিত হবে।",
    disclaimer:"মধ্যস্থতা স্বেচ্ছামূলক এবং বিরোধী পক্ষসমূহের প্রয়োজনীয় লিখিত সম্মতির ওপর নির্ভরশীল। কোনো ফলাফলের নিশ্চয়তা দেওয়া হয় না।"
  }
} as const;
