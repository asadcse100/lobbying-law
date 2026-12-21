"use client";

import type { Locale } from "@/lib/locale";

export type LegalDocumentType = "privacy_policy" | "terms_of_use" | "disclaimer" | "cookie_notice";

type LegalCopy = {
  title: string;
  excerpt: string;
  body: string;
};

const copy: Record<LegalDocumentType, Record<Locale, LegalCopy>> = {
  privacy_policy: {
    en: {
      title: "Privacy Policy",
      excerpt: "How Lobbying and the Law (Bangladesh) Company Limited collects, uses, safeguards and discloses personal information in connection with this website and its services.",
      body: `
        <p><strong>Our commitment.</strong> Lobbying and the Law (Bangladesh) Company Limited (the “Company”, “we”, “us” or “our”) respects the privacy of visitors, applicants, clients, professional contacts and other individuals whose information we receive. This Privacy Policy explains our information-handling practices in connection with this website and the services described on it.</p>
        <h2>1. Scope and responsibility</h2>
        <p>This Policy applies to personal information collected through our website, online forms, enquiries, professional applications, payment-related workflows and communications with us. It should be read together with any engagement letter, mediation agreement, applicable Mediation Rules or service-specific notice that applies to a particular matter. Where a separate agreement imposes more specific confidentiality or information-handling obligations, that agreement will apply to the extent of any inconsistency.</p>
        <p>The Company is responsible for the personal information it determines to collect and process for its own website, intake, administration and service purposes. References in this Policy to applicable data-protection legislation include the laws of Bangladesh, including the Personal Data Protection Act, 2026, together with any applicable rules, regulations, directions and amendments.</p>
        <h2>2. Information we may collect</h2>
        <p>Depending on how you interact with us, we may collect the following categories of information:</p>
        <ul>
          <li><strong>Identity and contact details:</strong> name, email address, telephone number, mailing address and preferred method of contact.</li>
          <li><strong>Organisation and professional details:</strong> employer or organisation, position, professional experience, qualifications, areas of expertise and information submitted with an application.</li>
          <li><strong>Enquiry and mediation-intake information:</strong> the names and contact details of parties or representatives, a summary of the dispute, the nature of the matter, relevant procedural information, stated preferences and other information you choose to provide.</li>
          <li><strong>Service and transaction information:</strong> reference numbers, invoice details, payment status, selected payment provider and transaction identifiers needed for reconciliation. Payment-card credentials, wallet PINs and banking passwords should be entered only on the relevant payment provider’s secure checkout, not into our public forms.</li>
          <li><strong>Technical and security information:</strong> date and time of access, IP address, browser and device information, session or security logs and information needed to protect the website and prevent misuse.</li>
          <li><strong>Communications:</strong> messages, documents and records you send to us or that are generated while responding to your request.</li>
        </ul>
        <h2>3. How we use information</h2>
        <p>We use personal information only for purposes connected with our operations and the interaction you have requested, including to:</p>
        <ul>
          <li>respond to enquiries and provide information about our services;</li>
          <li>receive, assess and administer initial mediation requests and determine whether further information is required;</li>
          <li>manage professional, mediator, advisor, partner and other applications;</li>
          <li>communicate about appointments, meetings, fees, invoices and service administration;</li>
          <li>verify payment references and reconcile transactions with payment providers;</li>
          <li>maintain website functionality, security, audit records and service quality;</li>
          <li>meet applicable legal, regulatory, accounting and record-keeping obligations; and</li>
          <li>establish, exercise or defend legal rights and manage complaints or disputes.</li>
        </ul>
        <p>We process information on a lawful basis available under applicable law. Depending on the circumstances, this may include your consent, steps taken at your request before entering an engagement, performance of an agreement, compliance with a legal obligation, or a legitimate operational and security interest that does not override your rights.</p>
        <h2>4. Mediation requests and sensitive information</h2>
        <p>An online mediation request is an initial enquiry only. It does not, by itself, commence mediation or create an agreement to act. Please provide only the information requested in the form. Do not submit national identity or passport numbers, full bank-account details, card information, passwords, medical records or extensive confidential documents through a public form unless we have specifically requested them through an appropriate secure channel.</p>
        <p>We restrict access to matter-related information to personnel and service providers who need it for the relevant intake, administration or service purpose. Information will be shared with another party to a proposed mediation only where you have authorised that disclosure, where the applicable Mediation Rules or a written agreement permit it, or where disclosure is otherwise required or permitted by law. Any confidentiality obligations applicable to an actual mediation will be governed by the relevant Rules and written agreements.</p>
        <h2>5. When information may be shared</h2>
        <p>We do not sell personal information. We may disclose information, to the extent reasonably necessary and subject to appropriate safeguards, to:</p>
        <ul>
          <li>our authorised employees and administrative personnel;</li>
          <li>mediators, professional advisers or service professionals engaged for a matter, where disclosure is necessary and properly authorised;</li>
          <li>technology, hosting, communications, security, document-management and payment-service providers acting on our instructions or under their own applicable terms;</li>
          <li>banks, payment operators or financial institutions for transaction verification and reconciliation; and</li>
          <li>courts, regulators, law-enforcement bodies or other persons where disclosure is required by law, lawful process or a binding direction, or is necessary to protect legal rights and safety.</li>
        </ul>
        <h2>6. International processing</h2>
        <p>Some technology or service providers may process information in locations outside Bangladesh. Where personal information is transferred or made accessible across borders, we will assess the circumstances and apply the transfer conditions and safeguards required by applicable law. Further information about a particular transfer may be provided where required or appropriate.</p>
        <h2>7. Retention and security</h2>
        <p>We retain personal information for no longer than is reasonably necessary for the purpose for which it was collected, taking account of the status of a matter, contractual and professional requirements, applicable legal or regulatory duties, limitation periods, record-preservation obligations and the establishment or defence of legal claims. Information may then be securely deleted, anonymised or retained where a lawful reason requires continued preservation.</p>
        <p>We use appropriate technical and organisational measures designed to protect information against unauthorised access, disclosure, alteration, loss or destruction. No website, transmission method or storage system can be guaranteed to be completely secure. You should use a secure device and avoid sending confidential information through unsecured channels.</p>
        <h2>8. Your rights and choices</h2>
        <p>Subject to applicable law and any lawful restrictions, you may request access to personal information concerning you, correction or completion of inaccurate information, deletion where available, information about processing, portability where applicable, or withdrawal of consent where processing is based on consent. You may also raise an objection or complaint through the appropriate legal or regulatory channel.</p>
        <p>To make a privacy request, contact us through the Contact page and identify the request clearly. We may need to verify your identity and authority before acting. Withdrawal of consent does not affect processing already lawfully carried out or information that must be retained for another lawful purpose.</p>
        <h2>9. Children</h2>
        <p>This website is designed for business, institutional and professional use and is not directed to children. Please do not submit a child’s personal information unless you are legally authorised to do so and the information is necessary for a legitimate matter. We will handle any such information in accordance with applicable legal requirements.</p>
        <h2>10. Updates and contact</h2>
        <p>We may update this Policy to reflect changes in our services, technology, legal requirements or information-handling practices. The revised version will be published on this page with an updated effective date where applicable. For questions or requests concerning this Policy, please contact the Company through the Contact page of this website.</p>
      `
    },
    bn: {
      title: "গোপনীয়তা নীতিমালা",
      excerpt: "এই ওয়েবসাইট ও সংশ্লিষ্ট সেবার ক্ষেত্রে Lobbying and the Law (Bangladesh) Company Limited কীভাবে ব্যক্তিগত তথ্য সংগ্রহ, ব্যবহার, সংরক্ষণ ও প্রকাশ করে—তার বিবরণ।",
      body: `
        <p><strong>গোপনীয়তার প্রতি আমাদের অঙ্গীকার।</strong> Lobbying and the Law (Bangladesh) Company Limited (এই নীতিমালায় “কোম্পানি”, “আমরা” বা “আমাদের”) ওয়েবসাইটের দর্শনার্থী, আবেদনকারী, ক্লায়েন্ট, পেশাগত যোগাযোগ এবং যেসব ব্যক্তির তথ্য আমাদের কাছে আসে, তাঁদের গোপনীয়তাকে গুরুত্ব দেয়। এই নীতিমালায় ওয়েবসাইট ও এখানে বর্ণিত সেবার সঙ্গে সম্পর্কিত তথ্য সংগ্রহ, ব্যবহার, সংরক্ষণ এবং প্রকাশের পদ্ধতি ব্যাখ্যা করা হয়েছে।</p>
        <h2>১. নীতিমালার পরিধি ও দায়িত্ব</h2>
        <p>ওয়েবসাইট, অনলাইন ফরম, সাধারণ অনুসন্ধান, পেশাগত আবেদন, পেমেন্ট-সংক্রান্ত কার্যক্রম এবং আমাদের সঙ্গে যোগাযোগের মাধ্যমে সংগৃহীত ব্যক্তিগত তথ্যের ক্ষেত্রে এই নীতিমালা প্রযোজ্য। কোনো নির্দিষ্ট বিষয়ে স্বাক্ষরিত Engagement Letter, Mediation Agreement, প্রযোজ্য Mediation Rules বা পৃথক সেবা-সংক্রান্ত নোটিশ থাকলে সেগুলোর সঙ্গে এই নীতিমালা একত্রে পড়তে হবে। কোনো নির্দিষ্ট চুক্তিতে তথ্যের গোপনীয়তা বা ব্যবস্থাপনা সম্পর্কে অধিক নির্দিষ্ট শর্ত থাকলে, অসামঞ্জস্যের ক্ষেত্রে সেই চুক্তির শর্ত প্রাধান্য পাবে।</p>
        <p>ওয়েবসাইট পরিচালনা, আবেদন গ্রহণ, প্রশাসনিক কার্যক্রম এবং নিজস্ব সেবার প্রয়োজনে কোম্পানি যে ব্যক্তিগত তথ্যের ব্যবহার নির্ধারণ করে, তার দায়িত্ব কোম্পানি পালন করে। প্রযোজ্য তথ্য-সুরক্ষা আইনের মধ্যে বাংলাদেশের Personal Data Protection Act, 2026 এবং এর অধীন প্রযোজ্য বিধি, প্রবিধান, নির্দেশনা ও সংশোধনী অন্তর্ভুক্ত।</p>
        <h2>২. আমরা যেসব তথ্য সংগ্রহ করতে পারি</h2>
        <p>আপনি কীভাবে আমাদের সঙ্গে যোগাযোগ করছেন, তার ওপর নির্ভর করে নিম্নলিখিত তথ্য সংগ্রহ হতে পারে:</p>
        <ul>
          <li><strong>পরিচয় ও যোগাযোগের তথ্য:</strong> নাম, ইমেইল, ফোন নম্বর, ডাক ঠিকানা এবং যোগাযোগের পছন্দের মাধ্যম।</li>
          <li><strong>প্রতিষ্ঠান ও পেশাগত তথ্য:</strong> প্রতিষ্ঠান বা নিয়োগকর্তার নাম, পদবি, অভিজ্ঞতা, যোগ্যতা, দক্ষতার ক্ষেত্র এবং আবেদনে দেওয়া বিবরণ।</li>
          <li><strong>অনুসন্ধান ও মধ্যস্থতার প্রাথমিক তথ্য:</strong> পক্ষসমূহ বা প্রতিনিধির নাম ও যোগাযোগের তথ্য, বিরোধের সংক্ষিপ্ত বিবরণ, বিষয়টির ধরন, প্রাসঙ্গিক কার্যক্রমের তথ্য, পছন্দ এবং আপনার দেওয়া অন্যান্য তথ্য।</li>
          <li><strong>সেবা ও লেনদেনের তথ্য:</strong> রেফারেন্স নম্বর, ইনভয়েসের বিবরণ, পেমেন্টের অবস্থা, নির্বাচিত পেমেন্ট সেবা প্রদানকারী এবং লেনদেন যাচাইয়ের প্রয়োজনীয় পরিচিতি। কার্ডের গোপন তথ্য, ওয়ালেট PIN বা ব্যাংকিং পাসওয়ার্ড কেবল সংশ্লিষ্ট পেমেন্ট সেবা প্রদানকারীর নিরাপদ Checkout-এ প্রদান করবেন; আমাদের Public Form-এ নয়।</li>
          <li><strong>প্রযুক্তিগত ও নিরাপত্তা-সংক্রান্ত তথ্য:</strong> ওয়েবসাইট ব্যবহারের তারিখ ও সময়, IP address, Browser ও Device-এর তথ্য, Session বা Security Log এবং ওয়েবসাইট সুরক্ষার জন্য প্রয়োজনীয় তথ্য।</li>
          <li><strong>যোগাযোগ ও নথি:</strong> আপনি আমাদের যে বার্তা বা নথি পাঠান এবং আপনার অনুরোধের জবাবে তৈরি হওয়া যোগাযোগের রেকর্ড।</li>
        </ul>
        <h2>৩. তথ্য ব্যবহারের উদ্দেশ্য</h2>
        <p>আমাদের কার্যক্রম ও আপনার অনুরোধ করা যোগাযোগ বা সেবার সঙ্গে সংশ্লিষ্ট উদ্দেশ্যে তথ্য ব্যবহার করা হয়। যেমন:</p>
        <ul>
          <li>সাধারণ অনুসন্ধানের জবাব দেওয়া এবং সেবা সম্পর্কে তথ্য প্রদান;</li>
          <li>মধ্যস্থতার প্রাথমিক আবেদন গ্রহণ, মূল্যায়ন ও পরিচালনা এবং প্রয়োজনীয় অতিরিক্ত তথ্য নির্ধারণ;</li>
          <li>পেশাগত, Mediator, Advisor, Partner এবং অন্যান্য আবেদন পরিচালনা;</li>
          <li>নিয়োগ, সভা, ফি, ইনভয়েস ও সেবা-সংক্রান্ত প্রশাসনিক যোগাযোগ;</li>
          <li>পেমেন্ট রেফারেন্স যাচাই এবং পেমেন্ট সেবা প্রদানকারীর সঙ্গে লেনদেন মিলিয়ে দেখা;</li>
          <li>ওয়েবসাইটের কার্যকারিতা, নিরাপত্তা, Audit Record ও সেবার মান বজায় রাখা;</li>
          <li>প্রযোজ্য আইন, নিয়ন্ত্রক নির্দেশনা, হিসাব ও নথি সংরক্ষণের বাধ্যবাধকতা পালন; এবং</li>
          <li>আইনগত অধিকার প্রতিষ্ঠা, প্রয়োগ বা প্রতিরক্ষা এবং অভিযোগ বা বিরোধ ব্যবস্থাপনা।</li>
        </ul>
        <p>প্রযোজ্য আইনে অনুমোদিত বৈধ ভিত্তিতে তথ্য প্রক্রিয়াকরণ করা হয়। পরিস্থিতি অনুযায়ী এর মধ্যে আপনার সম্মতি, আপনার অনুরোধে চুক্তির পূর্ববর্তী পদক্ষেপ, চুক্তি সম্পাদন, আইনগত বাধ্যবাধকতা অথবা আপনার অধিকার ক্ষুণ্ন না করে কোম্পানির বৈধ পরিচালনাগত ও নিরাপত্তা-স্বার্থ অন্তর্ভুক্ত হতে পারে।</p>
        <h2>৪. মধ্যস্থতার আবেদন ও সংবেদনশীল তথ্য</h2>
        <p>অনলাইন মধ্যস্থতার আবেদন কেবল প্রাথমিক অনুরোধ; শুধু ফরম জমা দেওয়ার মাধ্যমে মধ্যস্থতা শুরু হয় না বা কোম্পানির সেবা প্রদানের চুক্তি সৃষ্টি হয় না। ফরমে যতটুকু তথ্য চাওয়া হয়েছে, ততটুকুই প্রদান করুন। যথাযথ নিরাপদ মাধ্যমে আলাদাভাবে অনুরোধ করা না হলে Public Form-এ জাতীয় পরিচয়পত্র বা পাসপোর্ট নম্বর, পূর্ণ ব্যাংক হিসাবের তথ্য, কার্ডের তথ্য, পাসওয়ার্ড, চিকিৎসা-সংক্রান্ত নথি বা বিস্তৃত গোপনীয় দলিল পাঠাবেন না।</p>
        <p>সংশ্লিষ্ট আবেদন গ্রহণ, যাচাই, প্রশাসন বা সেবার প্রয়োজনে যাঁদের তথ্য জানা প্রয়োজন, কেবল তাঁদের প্রবেশাধিকার সীমিত রাখার ব্যবস্থা করা হয়। প্রস্তাবিত মধ্যস্থতার অন্য কোনো পক্ষের কাছে আপনার তথ্য প্রকাশ করা হবে কেবল আপনার অনুমোদন থাকলে, প্রযোজ্য Mediation Rules বা লিখিত চুক্তিতে অনুমতি থাকলে, অথবা আইন অনুযায়ী প্রকাশ প্রয়োজন বা অনুমোদিত হলে। প্রকৃত মধ্যস্থতার গোপনীয়তার শর্ত সংশ্লিষ্ট Rules ও লিখিত চুক্তি দ্বারা নির্ধারিত হবে।</p>
        <h2>৫. তথ্য কার সঙ্গে শেয়ার হতে পারে</h2>
        <p>আমরা ব্যক্তিগত তথ্য বিক্রি করি না। প্রয়োজনীয়তা ও উপযুক্ত সুরক্ষা বিবেচনায় সীমিত পরিসরে নিম্নলিখিত ব্যক্তি বা প্রতিষ্ঠানের কাছে তথ্য প্রকাশ করা হতে পারে:</p>
        <ul>
          <li>কোম্পানির অনুমোদিত কর্মকর্তা ও প্রশাসনিক কর্মী;</li>
          <li>সংশ্লিষ্ট বিষয়ে নিয়োজিত Mediator, পেশাগত উপদেষ্টা বা সেবা-পেশাজীবী—যেখানে প্রকাশ প্রয়োজনীয় ও অনুমোদিত;</li>
          <li>প্রযুক্তি, Hosting, যোগাযোগ, নিরাপত্তা, Document Management ও Payment Service Provider;</li>
          <li>লেনদেন যাচাই ও হিসাব সমন্বয়ের জন্য ব্যাংক, পেমেন্ট অপারেটর বা আর্থিক প্রতিষ্ঠান; এবং</li>
          <li>আইন, বৈধ প্রক্রিয়া বা বাধ্যতামূলক নির্দেশে প্রয়োজন হলে আদালত, নিয়ন্ত্রক সংস্থা, আইন প্রয়োগকারী সংস্থা বা অধিকার ও নিরাপত্তা রক্ষায় সংশ্লিষ্ট ব্যক্তি।</li>
        </ul>
        <h2>৬. দেশের বাইরে তথ্য প্রক্রিয়াকরণ</h2>
        <p>কিছু প্রযুক্তি বা সেবা প্রদানকারী বাংলাদেশের বাইরে অবস্থিত ব্যবস্থায় তথ্য প্রক্রিয়াকরণ করতে পারে। ব্যক্তিগত তথ্য দেশের বাইরে স্থানান্তর বা সেখান থেকে ব্যবহারের সুযোগ তৈরি হলে, পরিস্থিতি যাচাই করে প্রযোজ্য আইনের নির্ধারিত শর্ত ও সুরক্ষাব্যবস্থা অনুসরণ করা হবে। প্রয়োজন বা আইনগত বাধ্যবাধকতা থাকলে নির্দিষ্ট স্থানান্তর সম্পর্কে অতিরিক্ত তথ্য দেওয়া হবে।</p>
        <h2>৭. তথ্য সংরক্ষণ ও নিরাপত্তা</h2>
        <p>যে উদ্দেশ্যে তথ্য সংগ্রহ করা হয়েছে, সেই উদ্দেশ্য পূরণে যুক্তিসঙ্গতভাবে যতদিন প্রয়োজন, ততদিন তথ্য সংরক্ষণ করা হয়। কোনো বিষয়ের অবস্থা, চুক্তি ও পেশাগত প্রয়োজন, আইনগত বা নিয়ন্ত্রক বাধ্যবাধকতা, তামাদি-সংক্রান্ত সময়সীমা, নথি সংরক্ষণের দায়িত্ব এবং আইনগত দাবি প্রতিষ্ঠা বা প্রতিরক্ষার প্রয়োজন বিবেচনায় রাখা হয়। প্রয়োজন শেষ হলে তথ্য নিরাপদভাবে মুছে ফেলা, পরিচয়-অপসারণ করা অথবা আইনসম্মত কারণে সংরক্ষণ করা হতে পারে।</p>
        <p>অননুমোদিত প্রবেশ, প্রকাশ, পরিবর্তন, হারিয়ে যাওয়া বা ধ্বংসের ঝুঁকি কমাতে উপযুক্ত প্রযুক্তিগত ও সাংগঠনিক ব্যবস্থা গ্রহণের চেষ্টা করা হয়। তবে কোনো ওয়েবসাইট, তথ্য প্রেরণ-পদ্ধতি বা সংরক্ষণব্যবস্থার সম্পূর্ণ নিরাপত্তা নিশ্চিত করা সম্ভব নয়। নিরাপদ Device ব্যবহার করুন এবং অনিরাপদ মাধ্যমে গোপনীয় তথ্য পাঠানো থেকে বিরত থাকুন।</p>
        <h2>৮. আপনার অধিকার ও পছন্দ</h2>
        <p>প্রযোজ্য আইন ও বৈধ সীমাবদ্ধতা সাপেক্ষে আপনি আপনার ব্যক্তিগত তথ্যের অনুলিপি বা বিবরণ চাওয়া, ভুল তথ্য সংশোধন বা সম্পূর্ণ করা, আইনসম্মত ক্ষেত্রে মুছে ফেলার অনুরোধ, প্রক্রিয়াকরণ সম্পর্কে তথ্য, প্রযোজ্য ক্ষেত্রে তথ্য স্থানান্তর এবং সম্মতির ভিত্তিতে প্রক্রিয়াকরণ হলে সম্মতি প্রত্যাহারের অনুরোধ করতে পারেন। উপযুক্ত আইনগত বা নিয়ন্ত্রক মাধ্যমে আপত্তি বা অভিযোগ জানানোর অধিকারও প্রযোজ্য হতে পারে।</p>
        <p>গোপনীয়তা-সংক্রান্ত অনুরোধ জানাতে ওয়েবসাইটের Contact পেজের মাধ্যমে কোম্পানির সঙ্গে যোগাযোগ করুন এবং অনুরোধের ধরন স্পষ্টভাবে উল্লেখ করুন। ব্যবস্থা নেওয়ার আগে পরিচয় ও কর্তৃত্ব যাচাই করা হতে পারে। সম্মতি প্রত্যাহার করলে ইতোমধ্যে আইনসম্মতভাবে সম্পন্ন প্রক্রিয়াকরণ বা অন্য বৈধ কারণে সংরক্ষণযোগ্য তথ্যের ওপর তার পূর্বপ্রভাব পড়বে না।</p>
        <h2>৯. শিশুদের তথ্য</h2>
        <p>এই ওয়েবসাইট মূলত ব্যবসায়িক, প্রাতিষ্ঠানিক ও পেশাগত ব্যবহারের জন্য; এটি শিশুদের লক্ষ্য করে তৈরি নয়। আইনগতভাবে অনুমোদিত এবং কোনো বৈধ বিষয়ের জন্য প্রয়োজনীয় না হলে শিশুর ব্যক্তিগত তথ্য জমা দেবেন না। এ ধরনের তথ্য পাওয়া গেলে প্রযোজ্য আইনগত শর্ত অনুযায়ী তা ব্যবস্থাপনা করা হবে।</p>
        <h2>১০. নীতিমালার পরিবর্তন ও যোগাযোগ</h2>
        <p>সেবা, প্রযুক্তি, আইনগত প্রয়োজন বা তথ্য ব্যবস্থাপনার পদ্ধতি পরিবর্তিত হলে এই নীতিমালা হালনাগাদ করা হতে পারে। প্রযোজ্য ক্ষেত্রে সংশোধিত কার্যকর তারিখসহ নতুন সংস্করণ এই পেজে প্রকাশ করা হবে। এই নীতিমালা সম্পর্কে প্রশ্ন বা অনুরোধের জন্য ওয়েবসাইটের Contact পেজের মাধ্যমে কোম্পানির সঙ্গে যোগাযোগ করুন।</p>
      `
    }
  },
  terms_of_use: {
    en: {
      title: "Terms of Use",
      excerpt: "The conditions governing access to and use of the Lobbying and the Law website.",
      body: `
        <p>These Terms of Use (“Terms”) govern your access to and use of the website operated by Lobbying and the Law (Bangladesh) Company Limited (the “Company”). By accessing or using this website, you agree to these Terms. If you do not agree, please discontinue use of the website.</p>
        <h2>1. Purpose and scope</h2>
        <p>This website provides general information about the Company, its mediation and advisory services, professional programmes, publications and ways to contact the Company. These Terms apply to website access and use. A particular service may also be governed by a separate engagement letter, fee proposal, mediation agreement, applicable Mediation Rules or other written terms. In the event of inconsistency, the specific written agreement will govern the relevant service to the extent of that inconsistency.</p>
        <h2>2. No legal advice or professional engagement</h2>
        <p>Website content is provided for general information and does not constitute legal, financial, investment, tax or other professional advice. Accessing the website, sending an enquiry, submitting an application or receiving an automated reference number does not create a solicitor-client relationship, fiduciary relationship, retainer, mediation appointment or other professional engagement with the Company or any mediator or adviser.</p>
        <p>No person is engaged to act for you unless and until the Company has completed its applicable review and the relevant engagement has been expressly accepted and documented in writing.</p>
        <h2>3. Mediation requests and services</h2>
        <p>An online request is an invitation for preliminary consideration only. It does not mean that the Company has accepted the matter, that another party has agreed to participate, or that mediation has commenced. Any mediation is subject to eligibility and conflict checks, applicable regulatory requirements and Mediation Rules, availability of suitable resources, fee arrangements and the required written consent of the parties and the Company.</p>
        <p>Mediation is voluntary. No settlement, recovery, award, resolution or completion date is promised. A request or participation in discussions does not suspend, extend or replace any court deadline, limitation period, auction date, statutory notice period or other procedural requirement. You remain responsible for protecting your legal rights and obtaining independent advice where necessary.</p>
        <h2>4. Your responsibilities</h2>
        <p>You agree to use the website lawfully and responsibly. When submitting information, you must ensure that it is accurate to the best of your knowledge, not misleading, and that you have the authority to provide it and to act for any organisation or person you represent. You must not submit information that infringes another person’s rights or that you are not authorised to disclose.</p>
        <p>You must not use the website to transmit unlawful, defamatory, threatening, fraudulent, malicious or infringing material; interfere with its operation; attempt unauthorised access; introduce malware; scrape or harvest information without permission; or use the website in a way that could impair its security, availability or reputation.</p>
        <h2>5. Intellectual property</h2>
        <p>Unless otherwise stated, the website and its content—including text, design, graphics, logos, publications and other materials—are owned by or used under licence by the Company and are protected by applicable intellectual property laws. You may view and print reasonable extracts for personal or internal business reference, provided that you retain all notices and do not alter the material. You must not reproduce, publish, distribute, commercially exploit or create derivative works from website content without prior written permission, except where permitted by law.</p>
        <h2>6. Third-party services and links</h2>
        <p>The website may refer to or link to third-party websites, payment services or external resources for convenience. Those services are operated independently and are subject to their own terms, privacy notices and security practices. The Company does not control and is not responsible for third-party content, availability, transactions or practices. You should review the relevant provider’s terms before using its service.</p>
        <h2>7. Website availability and information</h2>
        <p>We take reasonable steps to keep the website accessible and information current, but do not warrant that the website will be uninterrupted, error-free, secure or free from harmful components. Content may be changed, corrected, suspended or withdrawn without prior notice. Any dates, descriptions, fees or service information should be confirmed with the Company before you rely on them for a transaction or decision.</p>
        <h2>8. Liability</h2>
        <p>To the fullest extent permitted by applicable law, the Company excludes liability for loss arising from reliance on general website information, interruption or unavailability of the website, external links or third-party services, or unauthorised use of information transmitted through channels not approved by the Company. Nothing in these Terms excludes or limits liability that cannot lawfully be excluded or limited, or affects any right that cannot be waived under applicable law.</p>
        <h2>9. Suspension and changes</h2>
        <p>We may restrict, suspend or terminate access where reasonably necessary to protect the website, users, the Company or third parties, or to comply with law. We may revise these Terms from time to time. The updated version will be published on this page, and continued use after publication constitutes acceptance of the revised Terms to the extent recognised by applicable law.</p>
        <h2>10. Governing law and contact</h2>
        <p>These Terms are governed by the laws of Bangladesh, without prejudice to mandatory legal protections that apply to a user. Subject to any mandatory dispute-resolution procedure or jurisdictional rule, disputes concerning these Terms shall be submitted to the competent courts of Bangladesh. Questions about these Terms may be sent to the Company through the Contact page.</p>
      `
    },
    bn: {
      title: "ওয়েবসাইট ব্যবহারের শর্তাবলি",
      excerpt: "Lobbying and the Law-এর ওয়েবসাইটে প্রবেশ ও ব্যবহারের ক্ষেত্রে প্রযোজ্য শর্তাবলি।",
      body: `
        <p>এই ব্যবহারের শর্তাবলি (“শর্তাবলি”) Lobbying and the Law (Bangladesh) Company Limited (“কোম্পানি”) পরিচালিত ওয়েবসাইটে আপনার প্রবেশ ও ব্যবহার নিয়ন্ত্রণ করে। ওয়েবসাইট ব্যবহার বা এতে প্রবেশের মাধ্যমে আপনি এই শর্তাবলিতে সম্মতি প্রদান করছেন। সম্মত না হলে অনুগ্রহ করে ওয়েবসাইট ব্যবহার বন্ধ করুন।</p>
        <h2>১. উদ্দেশ্য ও প্রযোজ্যতা</h2>
        <p>এই ওয়েবসাইটে কোম্পানি, মধ্যস্থতা ও পরামর্শ সেবা, পেশাগত কার্যক্রম, প্রকাশনা এবং যোগাযোগের পদ্ধতি সম্পর্কে সাধারণ তথ্য দেওয়া হয়। ওয়েবসাইটে প্রবেশ ও ব্যবহারের ক্ষেত্রে এই শর্তাবলি প্রযোজ্য। কোনো নির্দিষ্ট সেবার জন্য পৃথক Engagement Letter, Fee Proposal, Mediation Agreement, প্রযোজ্য Mediation Rules বা লিখিত শর্তাবলি থাকতে পারে। কোনো অসামঞ্জস্য দেখা দিলে সংশ্লিষ্ট সেবার ক্ষেত্রে নির্দিষ্ট লিখিত চুক্তির শর্ত প্রাধান্য পাবে।</p>
        <h2>২. আইনি পরামর্শ বা পেশাগত নিয়োগ সৃষ্টি হয় না</h2>
        <p>ওয়েবসাইটের তথ্য সাধারণ অবগতির উদ্দেশ্যে প্রকাশ করা হয়। এগুলো কোনো আইনি, আর্থিক, বিনিয়োগ, কর বা অন্য পেশাগত পরামর্শ নয়। ওয়েবসাইট দেখা, অনুসন্ধান পাঠানো, আবেদন জমা দেওয়া বা স্বয়ংক্রিয় Reference Number পাওয়া—কোনোটির মাধ্যমেই কোম্পানি, কোনো Mediator বা Adviser-এর সঙ্গে আইনজীবী-গ্রাহক সম্পর্ক, Fiduciary Relationship, Retainer, Mediator Appointment বা অন্য কোনো পেশাগত নিয়োগ সৃষ্টি হয় না।</p>
        <p>প্রযোজ্য যাচাই সম্পন্ন করে কোম্পানি স্পষ্টভাবে লিখিতভাবে নিয়োগ গ্রহণ ও নথিভুক্ত না করা পর্যন্ত কোনো ব্যক্তি বা প্রতিষ্ঠান আপনার পক্ষে কাজ করার দায়িত্ব গ্রহণ করেছে বলে গণ্য হবে না।</p>
        <h2>৩. মধ্যস্থতার আবেদন ও সেবা</h2>
        <p>অনলাইনে আবেদন জমা দেওয়া কেবল প্রাথমিক বিবেচনার অনুরোধ। এর অর্থ এই নয় যে কোম্পানি বিষয়টি গ্রহণ করেছে, অন্য পক্ষ অংশগ্রহণে সম্মত হয়েছে বা মধ্যস্থতা শুরু হয়েছে। মধ্যস্থতা পরিচালনা নির্ভর করবে যোগ্যতা ও স্বার্থের সংঘাত যাচাই, প্রযোজ্য নিয়ন্ত্রক শর্ত ও Mediation Rules, উপযুক্ত সম্পদের প্রাপ্যতা, ফি-সংক্রান্ত ব্যবস্থা এবং পক্ষসমূহ ও কোম্পানির প্রয়োজনীয় লিখিত সম্মতির ওপর।</p>
        <p>মধ্যস্থতা স্বেচ্ছামূলক। কোনো সমঝোতা, ঋণ আদায়, পুরস্কার, বিরোধ নিষ্পত্তি বা নির্দিষ্ট সময়ের মধ্যে ফলাফলের নিশ্চয়তা দেওয়া হয় না। আবেদন বা আলোচনায় অংশগ্রহণের ফলে আদালতের সময়সীমা, তামাদি, নিলামের তারিখ, বিধিবদ্ধ নোটিশের সময় বা অন্য কোনো কার্যপ্রণালিগত সময়সীমা স্থগিত, বর্ধিত বা প্রতিস্থাপিত হয় না। নিজের আইনগত অধিকার রক্ষার দায়িত্ব আপনার; প্রয়োজন হলে স্বাধীন আইনি পরামর্শ গ্রহণ করুন।</p>
        <h2>৪. ব্যবহারকারীর দায়িত্ব</h2>
        <p>আপনি আইনসম্মত ও দায়িত্বশীলভাবে ওয়েবসাইট ব্যবহার করতে সম্মত হচ্ছেন। কোনো তথ্য জমা দিলে তা আপনার জানামতে সঠিক ও বিভ্রান্তিকর নয়—এটি নিশ্চিত করতে হবে। অন্য কোনো ব্যক্তি বা প্রতিষ্ঠানের পক্ষে তথ্য দিলে তা প্রদান ও প্রতিনিধিত্ব করার যথাযথ কর্তৃত্ব আপনার থাকতে হবে। যে তথ্য প্রকাশের অনুমতি আপনার নেই বা যা অন্যের অধিকার লঙ্ঘন করে, তা জমা দেওয়া যাবে না।</p>
        <p>ওয়েবসাইটে বেআইনি, মানহানিকর, হুমকিমূলক, প্রতারণামূলক, ক্ষতিকর বা অধিকার লঙ্ঘনকারী উপাদান পাঠানো; ওয়েবসাইটের কার্যক্রমে বাধা সৃষ্টি; অননুমোদিত প্রবেশের চেষ্টা; Malware যুক্ত করা; অনুমতি ছাড়া তথ্য সংগ্রহ বা Scraping; কিংবা নিরাপত্তা, প্রাপ্যতা বা সুনামের ক্ষতি হতে পারে—এমন ব্যবহার নিষিদ্ধ।</p>
        <h2>৫. মেধাস্বত্ব</h2>
        <p>ভিন্নভাবে উল্লেখ না থাকলে ওয়েবসাইট ও এর বিষয়বস্তু—যেমন লেখা, নকশা, গ্রাফিক্স, লোগো, প্রকাশনা ও অন্যান্য উপাদান—কোম্পানির মালিকানাধীন অথবা লাইসেন্সের ভিত্তিতে ব্যবহৃত এবং প্রযোজ্য মেধাস্বত্ব আইনে সুরক্ষিত। ব্যক্তিগত বা অভ্যন্তরীণ ব্যবসায়িক রেফারেন্সের জন্য যুক্তিসঙ্গত অংশ দেখা ও প্রিন্ট করা যাবে, তবে সব স্বত্ব-সংক্রান্ত নোটিশ অক্ষুণ্ণ রাখতে হবে এবং উপাদান পরিবর্তন করা যাবে না। আইন অনুমতি না দিলে কোম্পানির পূর্ব লিখিত অনুমতি ছাড়া ওয়েবসাইটের বিষয়বস্তু পুনরুৎপাদন, প্রকাশ, বিতরণ, বাণিজ্যিক ব্যবহার বা এর ওপর ভিত্তি করে নতুন কাজ তৈরি করা যাবে না।</p>
        <h2>৬. তৃতীয় পক্ষের সেবা ও লিংক</h2>
        <p>সুবিধার জন্য ওয়েবসাইটে তৃতীয় পক্ষের ওয়েবসাইট, পেমেন্ট সেবা বা বাইরের তথ্যসূত্রের উল্লেখ বা লিংক থাকতে পারে। এসব সেবা স্বাধীনভাবে পরিচালিত হয় এবং নিজস্ব শর্তাবলি, গোপনীয়তা নোটিশ ও নিরাপত্তা-পদ্ধতির অধীন। তৃতীয় পক্ষের বিষয়বস্তু, প্রাপ্যতা, লেনদেন বা কার্যপদ্ধতি কোম্পানির নিয়ন্ত্রণে নয়; এ বিষয়ে কোম্পানি দায় গ্রহণ করে না। কোনো সেবা ব্যবহারের আগে সংশ্লিষ্ট প্রদানকারীর শর্তাবলি পড়ে নিন।</p>
        <h2>৭. ওয়েবসাইটের প্রাপ্যতা ও তথ্য</h2>
        <p>ওয়েবসাইট সচল ও তথ্য হালনাগাদ রাখতে আমরা যুক্তিসঙ্গত পদক্ষেপ গ্রহণ করি; তবে নিরবচ্ছিন্ন, ত্রুটিমুক্ত, সম্পূর্ণ নিরাপদ বা ক্ষতিকর উপাদানমুক্ত কার্যক্রমের নিশ্চয়তা দেওয়া হয় না। পূর্ব নোটিশ ছাড়াই বিষয়বস্তু পরিবর্তন, সংশোধন, স্থগিত বা প্রত্যাহার করা হতে পারে। কোনো লেনদেন বা সিদ্ধান্তে নির্ভর করার আগে তারিখ, বিবরণ, ফি বা সেবা-সংক্রান্ত তথ্য কোম্পানির সঙ্গে নিশ্চিত করে নিন।</p>
        <h2>৮. দায়ের সীমাবদ্ধতা</h2>
        <p>প্রযোজ্য আইন যতটুকু অনুমতি দেয়, ততটুকু সীমার মধ্যে সাধারণ ওয়েবসাইটের তথ্যের ওপর নির্ভরতা, ওয়েবসাইটের বিঘ্ন বা অপ্রাপ্যতা, বাইরের লিংক বা তৃতীয় পক্ষের সেবা, অথবা কোম্পানি অনুমোদিত নয় এমন মাধ্যমে তথ্য পাঠানোর অননুমোদিত ব্যবহার থেকে উদ্ভূত ক্ষতির দায় কোম্পানি বর্জন করে। তবে প্রযোজ্য আইনে যে দায় বাদ দেওয়া বা সীমিত করা যায় না, কিংবা যে অধিকার পরিত্যাগ করা যায় না, এই শর্তাবলি তার ব্যতিক্রম সৃষ্টি করবে না।</p>
        <h2>৯. প্রবেশাধিকার স্থগিত ও শর্তাবলির পরিবর্তন</h2>
        <p>ওয়েবসাইট, ব্যবহারকারী, কোম্পানি বা তৃতীয় পক্ষের সুরক্ষা এবং আইনগত বাধ্যবাধকতা পালনের জন্য যুক্তিসঙ্গত প্রয়োজন হলে ওয়েবসাইটে প্রবেশাধিকার সীমিত, স্থগিত বা বন্ধ করা হতে পারে। সময়ের সঙ্গে এই শর্তাবলি সংশোধন করা হতে পারে। সংশোধিত সংস্করণ এই পেজে প্রকাশ করা হবে; প্রযোজ্য আইন যতটুকু স্বীকৃতি দেয়, প্রকাশের পর ওয়েবসাইট ব্যবহার অব্যাহত রাখলে সংশোধিত শর্তাবলি গ্রহণ করা হয়েছে বলে গণ্য হবে।</p>
        <h2>১০. প্রযোজ্য আইন ও যোগাযোগ</h2>
        <p>ব্যবহারকারীর ক্ষেত্রে প্রযোজ্য বাধ্যতামূলক আইনগত সুরক্ষার অধিকার অক্ষুণ্ণ রেখে এই শর্তাবলি বাংলাদেশের আইন অনুযায়ী পরিচালিত ও ব্যাখ্যা করা হবে। বাধ্যতামূলক বিরোধ নিষ্পত্তি পদ্ধতি বা এখতিয়ার-সংক্রান্ত বিধান সাপেক্ষে, এই শর্তাবলি থেকে উদ্ভূত বিরোধ বাংলাদেশের উপযুক্ত আদালতে উপস্থাপন করা হবে। শর্তাবলি সম্পর্কে প্রশ্ন থাকলে ওয়েবসাইটের Contact পেজের মাধ্যমে কোম্পানির সঙ্গে যোগাযোগ করুন।</p>
      `
    }
  },
  disclaimer: {
    en: {
      title: "Disclaimer",
      excerpt: "Important information about the nature, limits and proper use of the information and services described on this website.",
      body: `
        <p>This Disclaimer applies to the website operated by Lobbying and the Law (Bangladesh) Company Limited (the “Company”). It should be read together with the Website Terms of Use, Privacy Policy and any service-specific agreement or Mediation Rules that apply to a particular matter.</p>
        <h2>1. General information only</h2>
        <p>The information on this website is provided for general information and awareness. Although the Company seeks to keep published material accurate and current, the content may be incomplete, summarised, subject to change or not applicable to your particular circumstances. It should not be treated as an exhaustive statement of law, regulation, procedure or professional practice.</p>
        <h2>2. No legal, financial or professional advice</h2>
        <p>Nothing on this website constitutes legal advice, a legal opinion, financial or investment advice, tax advice or a recommendation to take or refrain from taking a particular action. Website content does not create a lawyer-client relationship, retainer, fiduciary relationship or professional engagement. You should obtain independent advice from a suitably qualified professional who can consider the facts and law relevant to your circumstances.</p>
        <h2>3. Mediation is voluntary and subject to agreement</h2>
        <p>Information about mediation, dispute resolution or institutional services describes general processes only. An online enquiry or initial request does not amount to acceptance of a case or commencement of mediation. A matter may proceed only after the applicable eligibility and conflict checks, regulatory requirements, Mediation Rules, fee arrangements and required written consents have been satisfied and the Company has confirmed acceptance in writing.</p>
        <p>A mediator facilitates discussions and does not act as the legal adviser or advocate of any party. Each participant remains responsible for obtaining independent legal advice where required and for making their own informed decisions.</p>
        <h2>4. No guaranteed result</h2>
        <p>The Company does not guarantee a settlement, recovery of any debt, restructuring, resolution, appointment of a particular mediator or completion within a specified period. Outcomes depend on the circumstances of the matter, the willingness and authority of the parties, applicable law and procedure, and other factors beyond the Company’s control.</p>
        <h2>5. Deadlines and legal rights remain your responsibility</h2>
        <p>Submitting a form, contacting the Company or participating in preliminary discussions does not suspend, extend or affect any court date, limitation period, appeal period, auction, statutory notice, enforcement step or other legal deadline. You must take independent steps to protect your rights and comply with all applicable deadlines unless a competent authority or binding written agreement expressly provides otherwise.</p>
        <h2>6. Regulatory and institutional references</h2>
        <p>Any reference to a regulatory circular, institutional listing, recognition, registration or professional status is limited to the specific description and source identified on the relevant page. It must not be interpreted as a representation that the Company is a government department, that a regulator endorses a particular case or outcome, or that any public authority guarantees the Company’s services. Regulatory status should be verified against the relevant official source.</p>
        <h2>7. External information and links</h2>
        <p>External links, third-party publications and references are provided for convenience or general context. The Company does not control those sources and does not warrant their accuracy, completeness, availability or continued relevance. Their inclusion does not constitute endorsement.</p>
        <h2>8. Limitation and updates</h2>
        <p>To the fullest extent permitted by applicable law, the Company disclaims responsibility for decisions made solely on the basis of general website content or for loss arising from reliance on information that is incomplete, outdated or not tailored to a particular matter. Nothing in this Disclaimer excludes liability that cannot lawfully be excluded. The Company may revise this Disclaimer as its services, website or legal requirements change. For clarification, please contact the Company through the Contact page before relying on website information for a material decision.</p>
      `
    },
    bn: {
      title: "দায়-অস্বীকার ও গুরুত্বপূর্ণ বিজ্ঞপ্তি",
      excerpt: "এই ওয়েবসাইটের তথ্য ও সেবার প্রকৃতি, সীমাবদ্ধতা এবং যথাযথ ব্যবহার সম্পর্কে গুরুত্বপূর্ণ নির্দেশনা।",
      body: `
        <p>এই দায়-অস্বীকার বিজ্ঞপ্তি Lobbying and the Law (Bangladesh) Company Limited (“কোম্পানি”) পরিচালিত ওয়েবসাইটের ক্ষেত্রে প্রযোজ্য। এটি ওয়েবসাইট ব্যবহারের শর্তাবলি, গোপনীয়তা নীতিমালা এবং কোনো নির্দিষ্ট বিষয়ে প্রযোজ্য সেবা-চুক্তি বা Mediation Rules-এর সঙ্গে একত্রে পড়তে হবে।</p>
        <h2>১. কেবল সাধারণ তথ্য</h2>
        <p>এই ওয়েবসাইটের তথ্য সাধারণ অবগতি ও ধারণা প্রদানের জন্য প্রকাশ করা হয়। প্রকাশিত তথ্য যথাসম্ভব নির্ভুল ও হালনাগাদ রাখার চেষ্টা করা হলেও তা অসম্পূর্ণ, সংক্ষিপ্ত, পরিবর্তনশীল অথবা আপনার নির্দিষ্ট পরিস্থিতিতে অপ্রযোজ্য হতে পারে। এটিকে আইন, বিধিমালা, কার্যপ্রণালি বা পেশাগত চর্চার পূর্ণাঙ্গ বিবরণ হিসেবে বিবেচনা করা যাবে না।</p>
        <h2>২. আইনি, আর্থিক বা পেশাগত পরামর্শ নয়</h2>
        <p>এই ওয়েবসাইটের কোনো তথ্য আইনি পরামর্শ, Legal Opinion, আর্থিক বা বিনিয়োগ পরামর্শ, কর-সংক্রান্ত পরামর্শ কিংবা কোনো নির্দিষ্ট পদক্ষেপ গ্রহণ বা বর্জনের সুপারিশ নয়। ওয়েবসাইটের বিষয়বস্তু আইনজীবী-গ্রাহক সম্পর্ক, Retainer, Fiduciary Relationship বা পেশাগত নিয়োগ সৃষ্টি করে না। আপনার পরিস্থিতির প্রাসঙ্গিক ঘটনা ও আইন বিবেচনা করতে সক্ষম যোগ্য পেশাজীবীর কাছ থেকে স্বাধীন পরামর্শ গ্রহণ করা উচিত।</p>
        <h2>৩. মধ্যস্থতা স্বেচ্ছামূলক এবং সম্মতিনির্ভর</h2>
        <p>মধ্যস্থতা, বিরোধ নিষ্পত্তি বা প্রাতিষ্ঠানিক সেবা সম্পর্কে ওয়েবসাইটের বর্ণনা কেবল সাধারণ প্রক্রিয়ার ধারণা দেয়। অনলাইন অনুসন্ধান বা প্রাথমিক আবেদন জমা দেওয়া কোনো মামলা গ্রহণ বা মধ্যস্থতা শুরু হওয়ার সমতুল্য নয়। প্রযোজ্য যোগ্যতা ও স্বার্থের সংঘাত যাচাই, নিয়ন্ত্রক শর্ত, Mediation Rules, ফি-সংক্রান্ত ব্যবস্থা এবং প্রয়োজনীয় লিখিত সম্মতি পূরণ হওয়ার পর কোম্পানি লিখিতভাবে গ্রহণ নিশ্চিত করলেই কেবল কোনো বিষয় মধ্যস্থতার জন্য অগ্রসর হতে পারে।</p>
        <p>Mediator আলোচনার প্রক্রিয়া পরিচালনা ও সহায়তা করেন; তিনি কোনো পক্ষের আইনি উপদেষ্টা বা প্রতিনিধি হিসেবে কাজ করেন না। প্রয়োজন অনুযায়ী প্রত্যেক অংশগ্রহণকারীকে স্বাধীন আইনি পরামর্শ নিতে হবে এবং নিজ দায়িত্বে অবগত সিদ্ধান্ত গ্রহণ করতে হবে।</p>
        <h2>৪. ফলাফলের নিশ্চয়তা নেই</h2>
        <p>কোম্পানি কোনো সমঝোতা, ঋণ আদায়, পুনর্গঠন, বিরোধ নিষ্পত্তি, নির্দিষ্ট Mediator নিয়োগ অথবা নির্দিষ্ট সময়ের মধ্যে প্রক্রিয়া সম্পন্ন হওয়ার নিশ্চয়তা দেয় না। ফলাফল নির্ভর করে বিষয়টির বাস্তব পরিস্থিতি, পক্ষসমূহের ইচ্ছা ও কর্তৃত্ব, প্রযোজ্য আইন ও কার্যপ্রণালি এবং কোম্পানির নিয়ন্ত্রণের বাইরে থাকা অন্যান্য বিষয়ের ওপর।</p>
        <h2>৫. সময়সীমা ও আইনগত অধিকার রক্ষার দায়িত্ব</h2>
        <p>ফরম জমা দেওয়া, কোম্পানির সঙ্গে যোগাযোগ করা বা প্রাথমিক আলোচনায় অংশ নেওয়ার ফলে আদালতের তারিখ, তামাদি, আপিলের সময়সীমা, নিলাম, বিধিবদ্ধ নোটিশ, ডিক্রি জারির পদক্ষেপ বা অন্য কোনো আইনগত সময়সীমা স্থগিত, বর্ধিত বা পরিবর্তিত হয় না। কোনো উপযুক্ত কর্তৃপক্ষ বা বাধ্যতামূলক লিখিত চুক্তি স্পষ্টভাবে ভিন্ন কিছু না বললে, নিজের অধিকার রক্ষা এবং সব প্রযোজ্য সময়সীমা মেনে চলার দায়িত্ব আপনার।</p>
        <h2>৬. নিয়ন্ত্রক ও প্রাতিষ্ঠানিক উল্লেখ</h2>
        <p>কোনো নিয়ন্ত্রক সার্কুলার, প্রাতিষ্ঠানিক তালিকাভুক্তি, স্বীকৃতি, নিবন্ধন বা পেশাগত অবস্থার উল্লেখ সংশ্লিষ্ট পেজে দেওয়া নির্দিষ্ট বিবরণ ও উৎসের মধ্যেই সীমাবদ্ধ। এ ধরনের উল্লেখের অর্থ কোম্পানি সরকারি কোনো বিভাগ, কোনো নিয়ন্ত্রক সংস্থা নির্দিষ্ট মামলা বা ফলাফলকে সমর্থন করে, অথবা কোনো সরকারি কর্তৃপক্ষ কোম্পানির সেবার নিশ্চয়তা দেয়—এমন নয়। প্রাতিষ্ঠানিক বা নিয়ন্ত্রক অবস্থান সংশ্লিষ্ট সরকারি উৎস থেকে যাচাই করা উচিত।</p>
        <h2>৭. বাইরের তথ্য ও লিংক</h2>
        <p>বাইরের ওয়েবসাইট, তৃতীয় পক্ষের প্রকাশনা এবং অন্যান্য তথ্যসূত্র সুবিধা বা সাধারণ প্রেক্ষাপটের জন্য দেওয়া হতে পারে। এসব উৎস কোম্পানির নিয়ন্ত্রণে নয়; সেগুলোর নির্ভুলতা, পূর্ণতা, প্রাপ্যতা বা বর্তমান প্রাসঙ্গিকতার নিশ্চয়তা কোম্পানি দেয় না। কোনো লিংক অন্তর্ভুক্ত থাকা মানেই সংশ্লিষ্ট বিষয়বস্তুর প্রতি সমর্থন নয়।</p>
        <h2>৮. দায়ের সীমা ও হালনাগাদ</h2>
        <p>প্রযোজ্য আইন যতটুকু অনুমতি দেয়, ততটুকু সীমার মধ্যে সাধারণ ওয়েবসাইটের তথ্যের ওপর এককভাবে নির্ভর করে নেওয়া সিদ্ধান্ত অথবা অসম্পূর্ণ, পুরোনো বা নির্দিষ্ট বিষয়ের জন্য প্রস্তুত নয়—এমন তথ্যের ওপর নির্ভরতার কারণে উদ্ভূত ক্ষতির দায় কোম্পানি বর্জন করে। তবে আইন অনুযায়ী যে দায় বর্জন করা যায় না, তা এই বিজ্ঞপ্তির মাধ্যমে বর্জিত হবে না। সেবা, ওয়েবসাইট বা আইনগত প্রয়োজন পরিবর্তিত হলে এই বিজ্ঞপ্তি সংশোধন করা হতে পারে। গুরুত্বপূর্ণ সিদ্ধান্তে ওয়েবসাইটের তথ্য ব্যবহারের আগে ব্যাখ্যার প্রয়োজন হলে Contact পেজের মাধ্যমে কোম্পানির সঙ্গে যোগাযোগ করুন।</p>
      `
    }
  },
  cookie_notice: {
    en: {
      title: "Cookie Notice",
      excerpt: "How cookies and similar technologies may be used to support website operation, security and your browsing experience.",
      body: `
        <p>This Cookie Notice explains how Lobbying and the Law (Bangladesh) Company Limited (the “Company”) may use cookies and similar technologies when you visit this website. It should be read together with our Privacy Policy.</p>
        <h2>1. What cookies are</h2>
        <p>Cookies are small text files placed on your browser or device by a website. Similar technologies may store or access information on your device to support sessions, remember settings, protect services or measure website performance. A cookie may be temporary and expire when you close your browser, or remain for a defined period unless deleted earlier.</p>
        <h2>2. Essential and security technologies</h2>
        <p>Cookies or similar technologies may be necessary to operate core website functions. Depending on the features you use, these may support secure sessions, authentication, form protection, load balancing, fraud prevention and the safe operation of administrative or client-facing areas. Disabling essential technologies may prevent some parts of the website from functioning correctly.</p>
        <h2>3. Preference, analytics and advertising technologies</h2>
        <p>Where preference technologies are enabled, they may remember choices such as language or display settings. Analytics technologies, if introduced, may help us understand aggregated website usage and improve navigation or content. Advertising or behavioural-tracking technologies, if ever used, will be separately identified. Optional cookies and similar technologies will be deployed only in accordance with applicable legal requirements, including any consent requirement that applies. This Notice does not by itself mean that every category described here is currently active.</p>
        <h2>4. Third-party services</h2>
        <p>Some features may rely on third-party services, such as payment providers, security tools, embedded resources or external links. Those providers may use their own cookies or technologies under their own privacy and cookie notices. Their practices are not controlled by the Company. Before completing a payment or using an external service, review the provider’s applicable terms and privacy information.</p>
        <h2>5. Managing cookies</h2>
        <p>You can usually configure your browser to block, restrict or delete cookies. Browser controls differ by provider and device. Blocking all cookies may affect sign-in, form submission, security checks or other essential functions. Where an optional-cookie preference or consent control is provided on the website, you may use it to change or withdraw the relevant choice. You may also contact the Company through the Contact page with a question about cookie use.</p>
        <h2>6. Retention and changes</h2>
        <p>Cookie duration depends on its purpose and the technology provider. Session cookies normally expire when the browser session ends; persistent cookies remain until their set expiry or deletion. The specific cookie name, provider, purpose and duration may vary as website features change. We will update this Notice when material changes are made to the technologies used on the website.</p>
        <h2>7. Contact</h2>
        <p>For questions about this Cookie Notice or the use of cookies on this website, please contact the Company through the Contact page. Please include the browser and device details where they are relevant to your enquiry.</p>
      `
    },
    bn: {
      title: "কুকি নোটিশ",
      excerpt: "ওয়েবসাইট পরিচালনা, নিরাপত্তা এবং ব্যবহারকারীর অভিজ্ঞতা বজায় রাখতে Cookies ও অনুরূপ প্রযুক্তি কীভাবে ব্যবহৃত হতে পারে।",
      body: `
        <p>এই কুকি নোটিশে Lobbying and the Law (Bangladesh) Company Limited (“কোম্পানি”) পরিচালিত ওয়েবসাইট ব্যবহারের সময় Cookies ও অনুরূপ প্রযুক্তির সম্ভাব্য ব্যবহার ব্যাখ্যা করা হয়েছে। এটি আমাদের গোপনীয়তা নীতিমালার সঙ্গে একত্রে পড়তে হবে।</p>
        <h2>১. Cookie কী</h2>
        <p>Cookie হলো ছোট আকারের Text File, যা কোনো ওয়েবসাইট আপনার Browser বা Device-এ সংরক্ষণ করতে পারে। Session পরিচালনা, পছন্দ মনে রাখা, সেবা সুরক্ষা বা ওয়েবসাইটের কার্যকারিতা বোঝার জন্য অনুরূপ প্রযুক্তিও Device-এ তথ্য সংরক্ষণ বা ব্যবহার করতে পারে। কোনো Cookie Browser বন্ধ করলে মেয়াদোত্তীর্ণ হতে পারে, আবার কোনোটি নির্ধারিত সময় পর্যন্ত সংরক্ষিত থাকতে পারে—যদি তার আগে মুছে না ফেলা হয়।</p>
        <h2>২. প্রয়োজনীয় ও নিরাপত্তা-সংক্রান্ত প্রযুক্তি</h2>
        <p>ওয়েবসাইটের মৌলিক কার্যক্রম সচল রাখতে কিছু Cookie বা অনুরূপ প্রযুক্তি প্রয়োজন হতে পারে। আপনি কোন সুবিধা ব্যবহার করছেন তার ওপর নির্ভর করে এগুলো Secure Session, Authentication, Form Protection, Load Balancing, Fraud Prevention এবং Admin বা Client-facing অংশের নিরাপদ কার্যক্রমে সহায়তা করতে পারে। প্রয়োজনীয় প্রযুক্তি বন্ধ করলে ওয়েবসাইটের কিছু অংশ সঠিকভাবে কাজ নাও করতে পারে।</p>
        <h2>৩. Preference, Analytics ও Advertising প্রযুক্তি</h2>
        <p>Preference Technology চালু থাকলে তা ভাষা বা Display Setting-এর মতো পছন্দ মনে রাখতে পারে। ভবিষ্যতে Analytics Technology যুক্ত করা হলে তা সমষ্টিগত ব্যবহারের ধরণ বুঝতে এবং Navigation বা Content উন্নত করতে সহায়তা করতে পারে। Advertising বা Behavioural Tracking Technology ব্যবহার করা হলে তা আলাদাভাবে চিহ্নিত করা হবে। ঐচ্ছিক Cookie বা অনুরূপ প্রযুক্তি প্রযোজ্য আইন এবং প্রয়োজনীয় সম্মতির শর্ত মেনে ব্যবহার করা হবে। এই নোটিশে কোনো Cookie Category-এর বিবরণ থাকা মানেই সেটি বর্তমানে সক্রিয়—এমন নয়।</p>
        <h2>৪. তৃতীয় পক্ষের সেবা</h2>
        <p>পেমেন্ট সেবা প্রদানকারী, নিরাপত্তা-সংক্রান্ত Tool, Embedded Resource বা External Link-এর মতো তৃতীয় পক্ষের সেবার ওপর ওয়েবসাইটের কিছু সুবিধা নির্ভর করতে পারে। সংশ্লিষ্ট প্রদানকারীরা তাদের নিজস্ব গোপনীয়তা ও Cookie Notice অনুযায়ী Cookie বা অনুরূপ প্রযুক্তি ব্যবহার করতে পারে। এসব কার্যক্রম কোম্পানির নিয়ন্ত্রণে নয়। পেমেন্ট সম্পন্ন করা বা বাইরের কোনো সেবা ব্যবহারের আগে সংশ্লিষ্ট প্রদানকারীর শর্তাবলি ও গোপনীয়তা-সংক্রান্ত তথ্য দেখে নিন।</p>
        <h2>৫. Cookie নিয়ন্ত্রণের পদ্ধতি</h2>
        <p>সাধারণত আপনার Browser-এর Setting থেকে Cookie Block, Restrict বা Delete করা যায়। Browser ও Device অনুযায়ী নিয়ন্ত্রণের পদ্ধতি ভিন্ন হতে পারে। সব Cookie বন্ধ করলে Sign-in, Form Submission, Security Check বা অন্য প্রয়োজনীয় সুবিধা ব্যাহত হতে পারে। ওয়েবসাইটে ঐচ্ছিক Cookie-সংক্রান্ত Preference বা Consent Control দেওয়া থাকলে সেখান থেকে সংশ্লিষ্ট পছন্দ পরিবর্তন বা সম্মতি প্রত্যাহার করা যাবে। Cookie ব্যবহার সম্পর্কে প্রশ্ন থাকলে Contact পেজের মাধ্যমে কোম্পানির সঙ্গে যোগাযোগ করতে পারেন।</p>
        <h2>৬. সংরক্ষণের মেয়াদ ও নোটিশের পরিবর্তন</h2>
        <p>Cookie-এর মেয়াদ তার উদ্দেশ্য ও প্রযুক্তি প্রদানকারীর ওপর নির্ভর করে। Session Cookie সাধারণত Browser Session শেষ হলে মুছে যায়; Persistent Cookie নির্ধারিত মেয়াদ পর্যন্ত থাকে অথবা ব্যবহারকারী মুছে না ফেলা পর্যন্ত সংরক্ষিত থাকতে পারে। ওয়েবসাইটের Feature পরিবর্তনের সঙ্গে নির্দিষ্ট Cookie-এর নাম, প্রদানকারী, উদ্দেশ্য ও মেয়াদও পরিবর্তিত হতে পারে। ওয়েবসাইটে ব্যবহৃত প্রযুক্তিতে গুরুত্বপূর্ণ পরিবর্তন হলে এই নোটিশ হালনাগাদ করা হবে।</p>
        <h2>৭. যোগাযোগ</h2>
        <p>এই Cookie Notice বা ওয়েবসাইটে Cookie ব্যবহারের বিষয়ে প্রশ্ন থাকলে Contact পেজের মাধ্যমে কোম্পানির সঙ্গে যোগাযোগ করুন। আপনার প্রশ্নের জন্য প্রাসঙ্গিক হলে Browser ও Device-এর বিবরণ উল্লেখ করুন।</p>
      `
    }
  }
};

export default function LegalDocumentFallback({ locale, type }: { locale: Locale; type: LegalDocumentType }) {
  const document = copy[type][locale];

  return (
    <div className="inner-page legal-notice-page">
      <section className="inner-hero">
        <span className="section-index">LEGAL / {type === "privacy_policy" ? "PRIVACY" : type === "terms_of_use" ? "TERMS" : type === "disclaimer" ? "DISCLAIMER" : "COOKIES"}</span>
        <h1>{document.title}</h1>
        <p>{document.excerpt}</p>
      </section>
      <section className="section-block legal-document rich-content-rendered" dangerouslySetInnerHTML={{ __html: document.body }} />
    </div>
  );
}
