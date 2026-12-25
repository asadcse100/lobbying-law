<?php

namespace Database\Seeders;

use App\Models\ContentEntry;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ResearchPublicationsSeeder extends Seeder
{
    /**
     * Create ten bilingual Research Brief entries for the Resources page.
     *
     * These are original editorial research briefs, not claims of completed
     * empirical field research. They are saved as Drafts for legal/editorial
     * review. Existing CMS entries are never overwritten on reruns.
     */
    public function run(): void
    {
        $publications = [
            'en' => [
                [
                    'slug' => 'integrity-in-lobbying-and-transparent-advocacy',
                    'category' => 'Lobbying & Government Relations',
                    'title' => 'Integrity in Lobbying: A Practical Framework for Transparent Government Engagement',
                    'excerpt' => 'A practical research brief on lawful policy engagement, transparency, conflicts of interest, evidence-based advocacy and accountability for organisations engaging with public institutions.',
                    'seo_title' => 'Integrity in Lobbying & Transparent Advocacy | Lobbying and The Law',
                    'seo_description' => 'Explore the principles and practical controls that support transparent, evidence-based and accountable government relations.',
                    'body' => <<<'HTML'
<p>Lobbying and public-policy advocacy can help decision-makers understand the practical effects of proposed laws, regulations and government programmes. Their legitimacy depends on the quality of information presented, the openness of the engagement and the safeguards used to prevent improper influence.</p>
<h4>Research focus</h4>
<ul>
<li>How organisations define a lawful advocacy purpose and identify the public institutions responsible for a decision.</li>
<li>How to document meetings, submissions, instructions, stakeholder interests and material communications.</li>
<li>How to identify conflicts of interest, protect confidential information and maintain clear approval controls.</li>
<li>How evidence, balanced analysis and transparent disclosure can strengthen policy dialogue.</li>
</ul>
<p>This brief uses the OECD <a href="https://legalinstruments.oecd.org/en/instruments/OECD-LEGAL-0379" target="_blank" rel="noopener noreferrer">Recommendation on Transparency and Integrity in Lobbying and Influence</a> as an international reference. Applicable domestic obligations must be assessed by activity, sector and jurisdiction; this brief does not assume that one single lobbying statute governs every engagement.</p>
<p><em>Scope note: This is an editorial research brief, not a report of original fieldwork. It is for general information and does not constitute legal advice.</em></p>
HTML,
                ],
                [
                    'slug' => 'regulatory-engagement-compliance-bangladesh',
                    'category' => 'Regulatory Compliance',
                    'title' => 'Regulatory Engagement in Bangladesh: Building a Compliance-First Strategy',
                    'excerpt' => 'A structured approach to understanding regulators, tracking obligations, preparing submissions and maintaining a reliable record of institutional engagement.',
                    'seo_title' => 'Regulatory Engagement in Bangladesh | Research Brief',
                    'seo_description' => 'A compliance-first framework for businesses engaging with regulators and public institutions in Bangladesh.',
                    'body' => <<<'HTML'
<p>Businesses often interact with several public authorities during licensing, approvals, inspections, reporting, tax, trade and ongoing operations. A planned engagement process can help an organisation identify the correct authority, understand the applicable procedure and communicate its position accurately.</p>
<h4>Research focus</h4>
<ul>
<li>Mapping the regulator, decision-maker, statutory function and relevant point of contact for each issue.</li>
<li>Maintaining an obligation register with deadlines, responsible officers, supporting documents and review dates.</li>
<li>Preparing concise, evidence-based representations and keeping a complete record of submissions and responses.</li>
<li>Using formal information channels responsibly, including the procedures available under the <a href="https://bdlaws.minlaw.gov.bd/act-1011/act-chapter-print-2219.html" target="_blank" rel="noopener noreferrer">Right to Information Act, 2009</a> where applicable.</li>
</ul>
<p>The brief encourages organisations to distinguish routine regulatory compliance from policy advocacy and to obtain sector-specific advice before relying on any approval, exemption or administrative communication.</p>
<p><em>Scope note: This is an editorial research brief, not a report of original fieldwork. It is for general information and does not constitute legal advice.</em></p>
HTML,
                ],
                [
                    'slug' => 'public-procurement-integrity-and-accountability',
                    'category' => 'Public Procurement',
                    'title' => 'Public Procurement Integrity: Transparency, Competition and Conflict-of-Interest Controls',
                    'excerpt' => 'An analysis of procurement governance, supplier due diligence, beneficial ownership, fair competition and documented engagement across the public tender lifecycle.',
                    'seo_title' => 'Public Procurement Integrity | Bangladesh Research Brief',
                    'seo_description' => 'Understand procurement integrity, transparency, competition and conflict-of-interest controls in Bangladesh.',
                    'body' => <<<'HTML'
<p>Public procurement creates important opportunities for businesses, while requiring careful attention to fairness, competition, value for money and public accountability. Suppliers need to understand the tender documents and the applicable procurement rules before deciding whether and how to participate.</p>
<h4>Research focus</h4>
<ul>
<li>Preparing a compliant bid calendar, eligibility checklist and document-control process.</li>
<li>Managing beneficial ownership, consortium relationships, subcontractors and conflicts of interest.</li>
<li>Keeping clarification requests and communications within the official procurement process.</li>
<li>Understanding the direction of current reforms under the <a href="https://www.bppa.gov.bd/media-communication/news-1517.html" target="_blank" rel="noopener noreferrer">Public Procurement Rules, 2025</a> and the <a href="https://www.bppa.gov.bd/media-communication/news-1549.html" target="_blank" rel="noopener noreferrer">Public Procurement (Amendment) Act, 2026</a>.</li>
</ul>
<p>The applicable tender documents, amendments, authority instructions and current official publications should always be checked for the specific procurement. No informal contact should be used to bypass equal treatment or the prescribed process.</p>
<p><em>Scope note: This is an editorial research brief, not a report of original fieldwork. It is for general information and does not constitute legal advice.</em></p>
HTML,
                ],
                [
                    'slug' => 'corporate-governance-and-regulatory-risk',
                    'category' => 'Corporate Governance',
                    'title' => 'Corporate Governance and Regulatory Risk: Accountability in Institutional Engagement',
                    'excerpt' => 'A governance-focused brief on board oversight, delegated authority, compliance ownership, disclosure and the management of regulatory risk.',
                    'seo_title' => 'Corporate Governance & Regulatory Risk | Research Brief',
                    'seo_description' => 'Explore board oversight, delegated authority and compliance controls for responsible institutional engagement.',
                    'body' => <<<'HTML'
<p>Institutional engagement should be treated as a governed business activity rather than an informal relationship-management exercise. Clear authority, accurate records and board-level oversight help organisations identify risks before they affect operations or reputation.</p>
<h4>Research focus</h4>
<ul>
<li>Defining who may approve, conduct and report regulatory or public-sector engagement.</li>
<li>Connecting compliance registers, internal audit, risk management and board reporting.</li>
<li>Recording conflicts, gifts, hospitality, third-party mandates and sensitive communications.</li>
<li>Reviewing the relevance of the <a href="https://bdlaws.minlaw.gov.bd/act-print-788.html" target="_blank" rel="noopener noreferrer">Companies Act, 1994</a> and, for listed issuers, the <a href="https://sec.gov.bd/slaws/Corporate_Governance_Code_10.06.2018.pdf" target="_blank" rel="noopener noreferrer">BSEC Corporate Governance Code</a>.</li>
</ul>
<p>The legal and governance requirements differ according to entity type, listing status, sector and transaction. The brief therefore focuses on a control framework and does not treat every governance instrument as universally applicable to every company.</p>
<p><em>Scope note: This is an editorial research brief, not a report of original fieldwork. It is for general information and does not constitute legal advice.</em></p>
HTML,
                ],
                [
                    'slug' => 'investment-facilitation-and-policy-predictability',
                    'category' => 'Investment & Public Policy',
                    'title' => 'Investment Facilitation and Policy Predictability: Constructive Public–Private Dialogue',
                    'excerpt' => 'A research brief on investment readiness, regulatory mapping, institutional coordination and transparent dialogue throughout the investment lifecycle.',
                    'seo_title' => 'Investment Facilitation & Policy Predictability | Research Brief',
                    'seo_description' => 'A practical framework for investment preparation, regulatory coordination and public-private dialogue in Bangladesh.',
                    'body' => <<<'HTML'
<p>Investment decisions depend not only on commercial opportunity but also on clarity about land, licensing, utilities, tax, foreign exchange, workforce, environmental approvals and sector-specific requirements. Investors benefit from mapping these requirements early and verifying each decision with the competent authority.</p>
<h4>Research focus</h4>
<ul>
<li>Preparing an approvals map for the project’s location, sector, ownership structure and operating model.</li>
<li>Using official investor-service channels, including the <a href="https://bida.gov.bd/" target="_blank" rel="noopener noreferrer">Bangladesh Investment Development Authority</a> and its <a href="https://irms.bida.gov.bd/header/bida_oss" target="_blank" rel="noopener noreferrer">One Stop Service information</a>.</li>
<li>Separating investment promotion, facilitation, licensing and regulatory decision-making roles.</li>
<li>Recording assumptions, conditions, timelines and follow-up responsibilities in a project compliance plan.</li>
</ul>
<p>Public-private dialogue is most useful when requests are specific, supported by documents and directed to the institution with the relevant mandate. Investors should conduct independent legal, financial, land and technical due diligence before making commitments.</p>
<p><em>Scope note: This is an editorial research brief, not a report of original fieldwork. It is for general information and does not constitute legal, tax or investment advice.</em></p>
HTML,
                ],
                [
                    'slug' => 'trade-customs-and-cross-border-compliance',
                    'category' => 'International Trade',
                    'title' => 'Trade, Customs and Cross-Border Compliance: Managing Regulatory Exposure',
                    'excerpt' => 'A practical overview of customs documentation, classification, valuation, licensing, border processes and escalation planning for importers and exporters.',
                    'seo_title' => 'Trade, Customs & Cross-Border Compliance | Research Brief',
                    'seo_description' => 'Explore key compliance controls for import, export and cross-border commercial operations in Bangladesh.',
                    'body' => <<<'HTML'
<p>Import and export operations bring together contracts, shipping documents, customs declarations, product standards, tax treatment, permits, banking arrangements and logistics. A gap in one part of the transaction can delay clearance, increase cost or create a dispute between commercial parties.</p>
<h4>Research focus</h4>
<ul>
<li>Aligning purchase orders, invoices, transport documents, origin information and customs declarations.</li>
<li>Reviewing product classification, customs valuation, applicable duties and any required permits with qualified specialists.</li>
<li>Maintaining a clear audit trail for amendments, inspections, payments and communications with authorities.</li>
<li>Using the official <a href="https://nbr.gov.bd/uploads/acts/Customs_Act_23_English.pdf" target="_blank" rel="noopener noreferrer">Customs Act, 2023 — authentic English text</a> as a starting reference while checking the Bangla law, commencement notices and subsequent instruments.</li>
</ul>
<p>Trade compliance is transaction-specific. Product descriptions, origin, valuation, trade measures and current notifications should be independently verified before goods are shipped or declared.</p>
<p><em>Scope note: This is an editorial research brief, not a report of original fieldwork. It is for general information and does not constitute customs, tax or legal advice.</em></p>
HTML,
                ],
                [
                    'slug' => 'banking-recovery-restructuring-and-mediation',
                    'category' => 'Banking & Dispute Resolution',
                    'title' => 'Banking Recovery, Restructuring and Mediation: A Consent-Based Pathway',
                    'excerpt' => 'An overview of structured negotiation and mediation in banking and finance disputes, with attention to informed consent, documentation and institutional safeguards.',
                    'seo_title' => 'Banking Recovery & Mediation | Bangladesh Research Brief',
                    'seo_description' => 'Explore consent-based mediation, documentation and governance considerations in banking recovery disputes.',
                    'body' => <<<'HTML'
<p>Banking and finance disputes may involve repayment capacity, security, restructuring proposals, documentation gaps and competing business priorities. A structured mediation process can provide a forum for parties to examine options and communicate with the assistance of an impartial intermediary, without assuming that every matter is suitable for settlement.</p>
<h4>Research focus</h4>
<ul>
<li>Preparing a verified statement of account, facility documents, security information and authority to negotiate.</li>
<li>Assessing realistic repayment or restructuring options and recording each party’s position.</li>
<li>Ensuring that participation is informed and voluntary and that any settlement is properly documented.</li>
<li>Reviewing the relevant <a href="https://www.bb.org.bd/en/index.php/mediaroom/circular" target="_blank" rel="noopener noreferrer">Bangladesh Bank circulars</a>, including the 2026 mediation-institution framework and subsequent directions.</li>
</ul>
<p>On 29 November 2026, Bangladesh Bank published a list of mediation institutions under its BRPD-2 Circular Letter No. 19/2026. The circular states that mediation is to proceed on the basis of mutual written consent and applicable Bangladesh Bank directions. Parties should verify the current circulars and case-specific legal position before proceeding.</p>
<p><em>Scope note: This is an editorial research brief, not a report of original fieldwork. It is for general information and does not constitute legal or financial advice.</em></p>
HTML,
                ],
                [
                    'slug' => 'administrative-decision-making-and-public-accountability',
                    'category' => 'Administrative Law & Accountability',
                    'title' => 'Administrative Decision-Making and Public Accountability: A Record-Based Approach',
                    'excerpt' => 'A research brief on administrative processes, reasoned submissions, official records, lawful review channels and responsible institutional communication.',
                    'seo_title' => 'Administrative Decision-Making & Accountability | Research Brief',
                    'seo_description' => 'A record-based approach to administrative engagement, public accountability and lawful review in Bangladesh.',
                    'body' => <<<'HTML'
<p>Administrative decisions can affect licences, registrations, public benefits, inspections, procurement and commercial operations. Organisations should understand the authority’s legal mandate, the procedure applicable to the matter and the records needed to explain their position.</p>
<h4>Research focus</h4>
<ul>
<li>Identifying the decision-maker, enabling instrument, procedural requirements and available review route.</li>
<li>Preparing a concise chronology supported by complete and authentic documents.</li>
<li>Using formal representations and lawful information channels, including the <a href="https://bdlaws.minlaw.gov.bd/act-1011/act-chapter-print-2219.html" target="_blank" rel="noopener noreferrer">Right to Information Act, 2009</a> where it applies.</li>
<li>Distinguishing administrative reconsideration, statutory appeal, judicial review and negotiated resolution.</li>
</ul>
<p>The appropriate remedy depends on the governing law, the nature of the decision, limitation periods and the facts. This brief encourages early identification of deadlines and careful review by qualified counsel before a challenge is filed.</p>
<p><em>Scope note: This is an editorial research brief, not a report of original fieldwork. It is for general information and does not constitute legal advice.</em></p>
HTML,
                ],
                [
                    'slug' => 'ai-regulatory-intelligence-and-responsible-governance',
                    'category' => 'Technology & Governance',
                    'title' => 'AI and Regulatory Intelligence: Responsible Technology for Public Affairs',
                    'excerpt' => 'A governance brief on using AI for regulatory monitoring and policy research while protecting confidentiality, data quality, fairness and human accountability.',
                    'seo_title' => 'AI & Regulatory Intelligence | Responsible Governance Brief',
                    'seo_description' => 'Explore responsible AI controls for policy research, regulatory monitoring and institutional engagement.',
                    'body' => <<<'HTML'
<p>Digital tools can help organisations monitor regulatory publications, organise documents, compare policy proposals and prepare research for institutional engagement. Artificial intelligence may improve speed and discovery, but it can also produce inaccurate summaries, omit context or expose confidential information if deployed without appropriate controls.</p>
<h4>Research focus</h4>
<ul>
<li>Maintaining source links, publication dates and version histories for regulatory intelligence.</li>
<li>Using human review to verify every legal proposition, deadline, quotation and recommendation.</li>
<li>Protecting privileged, personal, commercially sensitive and otherwise confidential information.</li>
<li>Applying principles in the <a href="https://www.unesco.org/ethics-ai/en/recommendation" target="_blank" rel="noopener noreferrer">UNESCO Recommendation on the Ethics of Artificial Intelligence</a>, including transparency, fairness, privacy and human oversight.</li>
</ul>
<p>AI should support professional judgement, not replace legal analysis or authorised decision-making. Organisations should assess system risks, access permissions, retention rules and accountability before using AI in sensitive public-affairs work.</p>
<p><em>Scope note: This is an editorial research brief, not a report of original fieldwork. It is for general information and does not constitute legal or technology advice.</em></p>
HTML,
                ],
                [
                    'slug' => 'commercial-dispute-prevention-and-contractual-resolution',
                    'category' => 'Commercial Dispute Resolution',
                    'title' => 'Commercial Dispute Prevention: Contract Design, Negotiation and Resolution Planning',
                    'excerpt' => 'A practical research brief on preventing commercial disputes through clearer contracts, escalation processes, negotiation planning and enforceable dispute-resolution clauses.',
                    'seo_title' => 'Commercial Dispute Prevention & Resolution Planning | Research Brief',
                    'seo_description' => 'Explore contract design, negotiation and dispute-resolution planning for commercial relationships.',
                    'body' => <<<'HTML'
<p>Many commercial disputes become more difficult because the contract does not clearly allocate risk, define performance evidence or explain what the parties should do when a problem first appears. Early dispute planning can preserve business relationships and improve the quality of decisions when performance is disrupted.</p>
<h4>Research focus</h4>
<ul>
<li>Drafting clear scope, milestones, payment conditions, change-control and notice provisions.</li>
<li>Establishing an escalation ladder that begins with operational discussion and moves, where appropriate, to senior negotiation, mediation or arbitration.</li>
<li>Choosing a dispute forum that fits the transaction, parties, seat, governing law and enforcement needs.</li>
<li>Reviewing the <a href="https://bdlaws.minlaw.gov.bd/act-print-850.html" target="_blank" rel="noopener noreferrer">Arbitration Act, 2001</a>, including the statutory requirements for a written arbitration agreement.</li>
</ul>
<p>No single dispute-resolution clause is suitable for every contract. The parties should obtain tailored advice before signing, particularly where cross-border enforcement, urgent relief, confidentiality or multiple contracts are involved.</p>
<p><em>Scope note: This is an editorial research brief, not a report of original fieldwork. It is for general information and does not constitute legal advice.</em></p>
HTML,
                ],
            ],
            'bn' => [
                [
                    'slug' => 'integrity-in-lobbying-and-transparent-advocacy',
                    'category' => 'লবিং ও সরকারি সম্পর্ক',
                    'title' => 'লবিংয়ে সততা: স্বচ্ছ সরকারি সম্পৃক্ততার একটি ব্যবহারিক কাঠামো',
                    'excerpt' => 'সরকারি প্রতিষ্ঠানের সঙ্গে নীতিগত সম্পৃক্ততায় আইনসম্মত পদ্ধতি, স্বচ্ছতা, স্বার্থের সংঘাত, তথ্যভিত্তিক বক্তব্য ও জবাবদিহি নিয়ে একটি গবেষণা-সংক্ষিপ্তসার।',
                    'seo_title' => 'লবিংয়ে সততা ও স্বচ্ছ অ্যাডভোকেসি | Lobbying and The Law',
                    'seo_description' => 'স্বচ্ছ, তথ্যভিত্তিক ও জবাবদিহিমূলক সরকারি সম্পর্ক গড়ার নীতি ও নিয়ন্ত্রণব্যবস্থা সম্পর্কে জানুন।',
                    'body' => <<<'HTML'
<p>লবিং ও জননীতি-সংক্রান্ত অ্যাডভোকেসি প্রস্তাবিত আইন, বিধিমালা ও সরকারি কর্মসূচির বাস্তব প্রভাব সম্পর্কে নীতিনির্ধারকদের ধারণা দিতে পারে। এ ধরনের সম্পৃক্ততার গ্রহণযোগ্যতা নির্ভর করে উপস্থাপিত তথ্যের মান, যোগাযোগের স্বচ্ছতা এবং অনুচিত প্রভাব প্রতিরোধের সুরক্ষাব্যবস্থার ওপর।</p>
<h4>গবেষণার বিষয়</h4>
<ul>
<li>আইনসম্মত অ্যাডভোকেসির উদ্দেশ্য নির্ধারণ এবং সংশ্লিষ্ট সরকারি প্রতিষ্ঠানের দায়িত্ব চিহ্নিত করা।</li>
<li>সভা, লিখিত মতামত, নির্দেশনা, অংশীজনের স্বার্থ ও গুরুত্বপূর্ণ যোগাযোগের রেকর্ড রাখা।</li>
<li>স্বার্থের সংঘাত শনাক্ত, গোপনীয় তথ্য সুরক্ষা এবং অভ্যন্তরীণ অনুমোদনব্যবস্থা বজায় রাখা।</li>
<li>তথ্য, ভারসাম্যপূর্ণ বিশ্লেষণ ও যথাযথ প্রকাশের মাধ্যমে নীতিগত সংলাপের মান বাড়ানো।</li>
</ul>
<p>এই গবেষণা-সংক্ষিপ্তসারে আন্তর্জাতিক রেফারেন্স হিসেবে OECD-এর <a href="https://legalinstruments.oecd.org/en/instruments/OECD-LEGAL-0379" target="_blank" rel="noopener noreferrer">Transparency and Integrity in Lobbying and Influence সংক্রান্ত সুপারিশ</a> ব্যবহার করা হয়েছে। কোন সম্পৃক্ততায় কী দেশীয় বাধ্যবাধকতা প্রযোজ্য হবে, তা কার্যক্রম, খাত ও বিচারব্যবস্থা অনুযায়ী যাচাই করতে হবে; সব সম্পৃক্ততার জন্য একটিমাত্র লবিং আইন রয়েছে—এমন অনুমান এখানে করা হয়নি।</p>
<p><em>পরিধি-সংক্রান্ত নোট: এটি একটি সম্পাদকীয় গবেষণা-সংক্ষিপ্তসার; মাঠপর্যায়ের মৌলিক গবেষণার প্রতিবেদন নয়। এটি সাধারণ তথ্যের জন্য, আইনি পরামর্শ নয়।</em></p>
HTML,
                ],
                [
                    'slug' => 'regulatory-engagement-compliance-bangladesh',
                    'category' => 'নিয়ন্ত্রক পরিপালন',
                    'title' => 'বাংলাদেশে নিয়ন্ত্রক প্রতিষ্ঠানের সঙ্গে সম্পৃক্ততা: পরিপালনভিত্তিক কৌশল',
                    'excerpt' => 'নিয়ন্ত্রক প্রতিষ্ঠান চিহ্নিত করা, বাধ্যবাধকতা অনুসরণ, লিখিত আবেদন প্রস্তুত এবং প্রাতিষ্ঠানিক যোগাযোগের নির্ভরযোগ্য রেকর্ড রাখার একটি কাঠামো।',
                    'seo_title' => 'বাংলাদেশে Regulatory Engagement | গবেষণা-সংক্ষিপ্তসার',
                    'seo_description' => 'বাংলাদেশে নিয়ন্ত্রক ও সরকারি প্রতিষ্ঠানের সঙ্গে ব্যবসায়িক সম্পৃক্ততার পরিপালনভিত্তিক কাঠামো।',
                    'body' => <<<'HTML'
<p>ব্যবসা পরিচালনার সময় লাইসেন্স, অনুমোদন, পরিদর্শন, প্রতিবেদন, কর, বাণিজ্য ও দৈনন্দিন কার্যক্রমে একাধিক সরকারি কর্তৃপক্ষের সঙ্গে যোগাযোগ করতে হয়। পরিকল্পিত সম্পৃক্ততা সঠিক কর্তৃপক্ষ শনাক্ত, প্রযোজ্য প্রক্রিয়া বোঝা এবং প্রতিষ্ঠানের অবস্থান যথাযথভাবে তুলে ধরতে সহায়তা করে।</p>
<h4>গবেষণার বিষয়</h4>
<ul>
<li>প্রতিটি বিষয়ের জন্য নিয়ন্ত্রক প্রতিষ্ঠান, সিদ্ধান্তগ্রহণকারী, আইনগত দায়িত্ব ও যোগাযোগের উপযুক্ত মাধ্যম চিহ্নিত করা।</li>
<li>সময়সীমা, দায়িত্বপ্রাপ্ত কর্মকর্তা, প্রয়োজনীয় দলিল ও পর্যালোচনার তারিখসহ compliance register রাখা।</li>
<li>সংক্ষিপ্ত, তথ্যভিত্তিক আবেদন প্রস্তুত এবং জমা ও জবাবের সম্পূর্ণ রেকর্ড সংরক্ষণ।</li>
<li>প্রযোজ্য ক্ষেত্রে <a href="https://bdlaws.minlaw.gov.bd/act-1011/act-chapter-print-2219.html" target="_blank" rel="noopener noreferrer">তথ্য অধিকার আইন, ২০০৯</a>-এর মতো আনুষ্ঠানিক তথ্যপ্রাপ্তির মাধ্যম দায়িত্বশীলভাবে ব্যবহার করা।</li>
</ul>
<p>নিয়মিত নিয়ন্ত্রক পরিপালন এবং নীতিগত অ্যাডভোকেসি এক বিষয় নয়। কোনো অনুমোদন, ছাড় বা প্রশাসনিক যোগাযোগের ওপর নির্ভর করার আগে সংশ্লিষ্ট খাতের বিধান ও বর্তমান নির্দেশনা যাচাই করা প্রয়োজন।</p>
<p><em>পরিধি-সংক্রান্ত নোট: এটি একটি সম্পাদকীয় গবেষণা-সংক্ষিপ্তসার; মাঠপর্যায়ের মৌলিক গবেষণার প্রতিবেদন নয়। এটি সাধারণ তথ্যের জন্য, আইনি পরামর্শ নয়।</em></p>
HTML,
                ],
                [
                    'slug' => 'public-procurement-integrity-and-accountability',
                    'category' => 'সরকারি ক্রয়',
                    'title' => 'সরকারি ক্রয়ে সততা: স্বচ্ছতা, প্রতিযোগিতা ও স্বার্থের সংঘাত নিয়ন্ত্রণ',
                    'excerpt' => 'সরকারি দরপত্রে ক্রয়-সুশাসন, সরবরাহকারীর যাচাই, প্রকৃত মালিকানা, ন্যায্য প্রতিযোগিতা ও নথিভুক্ত যোগাযোগ নিয়ে একটি বিশ্লেষণ।',
                    'seo_title' => 'সরকারি ক্রয়ে সততা | বাংলাদেশ গবেষণা-সংক্ষিপ্তসার',
                    'seo_description' => 'বাংলাদেশে সরকারি ক্রয়ে সততা, স্বচ্ছতা, প্রতিযোগিতা ও স্বার্থের সংঘাত নিয়ন্ত্রণ সম্পর্কে জানুন।',
                    'body' => <<<'HTML'
<p>সরকারি ক্রয় ব্যবসার জন্য গুরুত্বপূর্ণ সুযোগ তৈরি করে; একই সঙ্গে দরপত্রে ন্যায্যতা, প্রতিযোগিতা, অর্থের সর্বোত্তম ব্যবহার ও জনজবাবদিহি নিশ্চিত করা জরুরি। কোনো দরপত্রে অংশ নেওয়ার আগে দরপত্রের নথি ও প্রযোজ্য ক্রয়বিধি ভালোভাবে বোঝা প্রয়োজন।</p>
<h4>গবেষণার বিষয়</h4>
<ul>
<li>যোগ্যতা যাচাই, সময়সূচি, দরপত্রের নথি এবং অভ্যন্তরীণ document control প্রস্তুত করা।</li>
<li>প্রকৃত সুবিধাভোগী মালিকানা, consortium, subcontractor ও স্বার্থের সংঘাত ব্যবস্থাপনা।</li>
<li>আনুষ্ঠানিক ক্রয়প্রক্রিয়ার মধ্যেই clarification request ও যোগাযোগ নথিভুক্ত করা।</li>
<li><a href="https://www.bppa.gov.bd/media-communication/news-1517.html" target="_blank" rel="noopener noreferrer">Public Procurement Rules, 2025</a> এবং <a href="https://www.bppa.gov.bd/media-communication/news-1549.html" target="_blank" rel="noopener noreferrer">Public Procurement (Amendment) Act, 2026</a>-এর অধীনে চলমান সংস্কারের দিকনির্দেশনা পর্যালোচনা করা।</li>
</ul>
<p>প্রতিটি ক্রয়ের ক্ষেত্রে দরপত্রের শর্ত, সংশোধনী, কর্তৃপক্ষের নির্দেশনা ও সর্বশেষ সরকারি প্রকাশনা যাচাই করতে হবে। সমান সুযোগ বা নির্ধারিত প্রক্রিয়া পাশ কাটাতে কোনো অনানুষ্ঠানিক যোগাযোগ ব্যবহার করা উচিত নয়।</p>
<p><em>পরিধি-সংক্রান্ত নোট: এটি একটি সম্পাদকীয় গবেষণা-সংক্ষিপ্তসার; মাঠপর্যায়ের মৌলিক গবেষণার প্রতিবেদন নয়। এটি সাধারণ তথ্যের জন্য, আইনি পরামর্শ নয়।</em></p>
HTML,
                ],
                [
                    'slug' => 'corporate-governance-and-regulatory-risk',
                    'category' => 'কর্পোরেট গভর্ন্যান্স',
                    'title' => 'কর্পোরেট গভর্ন্যান্স ও নিয়ন্ত্রক ঝুঁকি: প্রাতিষ্ঠানিক সম্পৃক্ততায় জবাবদিহি',
                    'excerpt' => 'বোর্ডের তদারকি, দায়িত্ব অর্পণ, পরিপালনের মালিকানা, তথ্য প্রকাশ ও নিয়ন্ত্রক ঝুঁকি ব্যবস্থাপনা নিয়ে একটি গবেষণা-সংক্ষিপ্তসার।',
                    'seo_title' => 'কর্পোরেট গভর্ন্যান্স ও Regulatory Risk | গবেষণা',
                    'seo_description' => 'দায়িত্বশীল প্রাতিষ্ঠানিক সম্পৃক্ততার জন্য বোর্ড তদারকি ও পরিপালন নিয়ন্ত্রণ নিয়ে জানুন।',
                    'body' => <<<'HTML'
<p>সরকারি বা নিয়ন্ত্রক প্রতিষ্ঠানের সঙ্গে সম্পৃক্ততাকে অনানুষ্ঠানিক সম্পর্ক রক্ষার কাজ হিসেবে নয়, বরং সুশাসন-নিয়ন্ত্রিত ব্যবসায়িক কার্যক্রম হিসেবে বিবেচনা করা উচিত। সুস্পষ্ট দায়িত্ব, নির্ভুল রেকর্ড এবং বোর্ডের তদারকি প্রতিষ্ঠানের কার্যক্রম ও সুনাম ক্ষতিগ্রস্ত হওয়ার আগেই ঝুঁকি শনাক্ত করতে সহায়তা করে।</p>
<h4>গবেষণার বিষয়</h4>
<ul>
<li>কে নিয়ন্ত্রক বা সরকারি খাতের সম্পৃক্ততা অনুমোদন, পরিচালনা ও প্রতিবেদন করবেন তা নির্ধারণ করা।</li>
<li>পরিপালন রেজিস্টার, অভ্যন্তরীণ নিরীক্ষা, ঝুঁকি ব্যবস্থাপনা ও বোর্ড রিপোর্টিংয়ের সংযোগ তৈরি করা।</li>
<li>স্বার্থের সংঘাত, উপহার, আপ্যায়ন, তৃতীয় পক্ষের নিয়োগ ও সংবেদনশীল যোগাযোগ নথিভুক্ত করা।</li>
<li><a href="https://bdlaws.minlaw.gov.bd/act-print-788.html" target="_blank" rel="noopener noreferrer">কোম্পানী আইন, ১৯৯৪</a> এবং তালিকাভুক্ত ইস্যুয়ারদের ক্ষেত্রে <a href="https://sec.gov.bd/slaws/Corporate_Governance_Code_10.06.2018.pdf" target="_blank" rel="noopener noreferrer">BSEC Corporate Governance Code</a>-এর প্রাসঙ্গিকতা পর্যালোচনা করা।</li>
</ul>
<p>আইনি ও সুশাসন-সংক্রান্ত বাধ্যবাধকতা প্রতিষ্ঠানের ধরন, তালিকাভুক্তির অবস্থা, খাত ও লেনদেন অনুযায়ী ভিন্ন হতে পারে। তাই সব গভর্ন্যান্স বিধানকে সব প্রতিষ্ঠানের জন্য একইভাবে প্রযোজ্য ধরে নেওয়া যাবে না।</p>
<p><em>পরিধি-সংক্রান্ত নোট: এটি একটি সম্পাদকীয় গবেষণা-সংক্ষিপ্তসার; মাঠপর্যায়ের মৌলিক গবেষণার প্রতিবেদন নয়। এটি সাধারণ তথ্যের জন্য, আইনি পরামর্শ নয়।</em></p>
HTML,
                ],
                [
                    'slug' => 'investment-facilitation-and-policy-predictability',
                    'category' => 'বিনিয়োগ ও জননীতি',
                    'title' => 'বিনিয়োগ সহায়তা ও নীতির পূর্বানুমানযোগ্যতা: গঠনমূলক সরকারি-বেসরকারি সংলাপ',
                    'excerpt' => 'বিনিয়োগ প্রস্তুতি, নিয়ন্ত্রক অনুমোদনের মানচিত্র, প্রাতিষ্ঠানিক সমন্বয় এবং বিনিয়োগের পুরো জীবনচক্রে স্বচ্ছ সংলাপ নিয়ে একটি গবেষণা-সংক্ষিপ্তসার।',
                    'seo_title' => 'বিনিয়োগ সহায়তা ও নীতির পূর্বানুমানযোগ্যতা | গবেষণা',
                    'seo_description' => 'বাংলাদেশে বিনিয়োগ প্রস্তুতি, নিয়ন্ত্রক সমন্বয় ও সরকারি-বেসরকারি সংলাপের ব্যবহারিক কাঠামো।',
                    'body' => <<<'HTML'
<p>বিনিয়োগের সিদ্ধান্ত শুধু বাণিজ্যিক সম্ভাবনার ওপর নির্ভর করে না; জমি, লাইসেন্স, ইউটিলিটি, কর, বৈদেশিক মুদ্রা, জনবল, পরিবেশগত অনুমোদন ও খাতভিত্তিক শর্ত সম্পর্কেও স্পষ্ট ধারণা প্রয়োজন। শুরুতেই এসব বিষয় চিহ্নিত করে সংশ্লিষ্ট কর্তৃপক্ষের কাছ থেকে যাচাই করা বিনিয়োগকারীর জন্য সহায়ক।</p>
<h4>গবেষণার বিষয়</h4>
<ul>
<li>প্রকল্পের অবস্থান, খাত, মালিকানা ও পরিচালন মডেল অনুযায়ী অনুমোদনের মানচিত্র তৈরি করা।</li>
<li><a href="https://bida.gov.bd/" target="_blank" rel="noopener noreferrer">বাংলাদেশ বিনিয়োগ উন্নয়ন কর্তৃপক্ষ (BIDA)</a> এবং তাদের <a href="https://irms.bida.gov.bd/header/bida_oss" target="_blank" rel="noopener noreferrer">One Stop Service</a>-সংক্রান্ত সরকারি তথ্য ব্যবহার করা।</li>
<li>বিনিয়োগ প্রচার, বিনিয়োগ সহায়তা, লাইসেন্স প্রদান ও নিয়ন্ত্রক সিদ্ধান্তগ্রহণের ভূমিকা আলাদা করে বোঝা।</li>
<li>প্রকল্পের পরিপালন পরিকল্পনায় অনুমান, শর্ত, সম্ভাব্য সময়সীমা ও অনুসরণ-দায়িত্ব নথিভুক্ত করা।</li>
</ul>
<p>সরকারি-বেসরকারি সংলাপ তখনই কার্যকর হয়, যখন অনুরোধ নির্দিষ্ট, দলিলসমর্থিত এবং দায়িত্বপ্রাপ্ত প্রতিষ্ঠানের কাছে উপস্থাপিত হয়। বিনিয়োগের প্রতিশ্রুতি দেওয়ার আগে স্বাধীন আইনি, আর্থিক, ভূমি ও কারিগরি due diligence করা প্রয়োজন।</p>
<p><em>পরিধি-সংক্রান্ত নোট: এটি একটি সম্পাদকীয় গবেষণা-সংক্ষিপ্তসার; মাঠপর্যায়ের মৌলিক গবেষণার প্রতিবেদন নয়। এটি সাধারণ তথ্যের জন্য, আইনি, কর বা বিনিয়োগ পরামর্শ নয়।</em></p>
HTML,
                ],
                [
                    'slug' => 'trade-customs-and-cross-border-compliance',
                    'category' => 'আন্তর্জাতিক বাণিজ্য',
                    'title' => 'বাণিজ্য, কাস্টমস ও আন্তঃসীমান্ত পরিপালন: নিয়ন্ত্রক ঝুঁকি ব্যবস্থাপনা',
                    'excerpt' => 'আমদানি-রপ্তানিতে কাস্টমস নথি, পণ্যের শ্রেণিবিন্যাস, মূল্যায়ন, লাইসেন্স, সীমান্তপ্রক্রিয়া ও বিরোধ ব্যবস্থাপনা নিয়ে ব্যবহারিক ধারণা।',
                    'seo_title' => 'বাণিজ্য ও কাস্টমস পরিপালন | গবেষণা-সংক্ষিপ্তসার',
                    'seo_description' => 'বাংলাদেশে আমদানি, রপ্তানি ও আন্তঃসীমান্ত বাণিজ্যের গুরুত্বপূর্ণ পরিপালন নিয়ন্ত্রণ সম্পর্কে জানুন।',
                    'body' => <<<'HTML'
<p>আমদানি-রপ্তানির কার্যক্রমে চুক্তি, শিপিং নথি, কাস্টমস ঘোষণা, পণ্যের মান, কর, অনুমতিপত্র, ব্যাংকিং ব্যবস্থা ও পরিবহন একসঙ্গে কাজ করে। লেনদেনের এক অংশে ঘাটতি থাকলে পণ্য খালাসে বিলম্ব, অতিরিক্ত ব্যয় বা বাণিজ্যিক পক্ষগুলোর মধ্যে বিরোধ তৈরি হতে পারে।</p>
<h4>গবেষণার বিষয়</h4>
<ul>
<li>ক্রয়াদেশ, ইনভয়েস, পরিবহন নথি, উৎপত্তি-সংক্রান্ত তথ্য ও কাস্টমস ঘোষণার মধ্যে সামঞ্জস্য রাখা।</li>
<li>পণ্যের শ্রেণিবিন্যাস, কাস্টমস মূল্যায়ন, প্রযোজ্য শুল্ক ও অনুমতিপত্র যোগ্য বিশেষজ্ঞের মাধ্যমে যাচাই করা।</li>
<li>সংশোধনী, পরিদর্শন, অর্থপ্রদান ও কর্তৃপক্ষের সঙ্গে যোগাযোগের audit trail সংরক্ষণ করা।</li>
<li>প্রাথমিক রেফারেন্স হিসেবে <a href="https://nbr.gov.bd/uploads/acts/Customs_Act_23_English.pdf" target="_blank" rel="noopener noreferrer">Customs Act, 2023-এর authentic English text</a> দেখা এবং পাশাপাশি বাংলা আইন, কার্যকারিতার প্রজ্ঞাপন ও পরবর্তী নির্দেশনা যাচাই করা।</li>
</ul>
<p>বাণিজ্য পরিপালন প্রতিটি লেনদেনের তথ্যের ওপর নির্ভরশীল। পণ্য, উৎপত্তি, মূল্যায়ন, বাণিজ্যিক ব্যবস্থা ও সর্বশেষ প্রজ্ঞাপন পণ্য পাঠানো বা ঘোষণা করার আগে স্বাধীনভাবে যাচাই করা উচিত।</p>
<p><em>পরিধি-সংক্রান্ত নোট: এটি একটি সম্পাদকীয় গবেষণা-সংক্ষিপ্তসার; মাঠপর্যায়ের মৌলিক গবেষণার প্রতিবেদন নয়। এটি সাধারণ তথ্যের জন্য, কাস্টমস, কর বা আইনি পরামর্শ নয়।</em></p>
HTML,
                ],
                [
                    'slug' => 'banking-recovery-restructuring-and-mediation',
                    'category' => 'ব্যাংকিং ও বিরোধ নিষ্পত্তি',
                    'title' => 'ব্যাংকিং ঋণ পুনরুদ্ধার, পুনর্গঠন ও মেডিয়েশন: সম্মতিভিত্তিক সমাধানের পথ',
                    'excerpt' => 'ব্যাংকিং ও আর্থিক বিরোধে কাঠামোবদ্ধ আলোচনা ও মেডিয়েশনের ব্যবহার, অবহিত সম্মতি, নথিপত্র এবং প্রাতিষ্ঠানিক সুরক্ষা নিয়ে একটি বিশ্লেষণ।',
                    'seo_title' => 'ব্যাংকিং ঋণ পুনরুদ্ধার ও মেডিয়েশন | গবেষণা',
                    'seo_description' => 'ব্যাংকিং ঋণ পুনরুদ্ধার বিরোধে সম্মতিভিত্তিক মেডিয়েশন, নথিপত্র ও সুশাসন সম্পর্কে জানুন।',
                    'body' => <<<'HTML'
<p>ব্যাংকিং ও আর্থিক বিরোধে পরিশোধ সক্ষমতা, জামানত, পুনর্গঠনের প্রস্তাব, দলিলের ঘাটতি এবং পক্ষগুলোর ব্যবসায়িক অগ্রাধিকার জড়িত থাকতে পারে। কাঠামোবদ্ধ মেডিয়েশন পক্ষগুলোকে নিরপেক্ষ মধ্যস্থতাকারীর সহায়তায় বিকল্প সমাধান পর্যালোচনা ও আলোচনা করার সুযোগ দেয়; তবে সব বিরোধ যে সমঝোতার উপযোগী, এমন নয়।</p>
<h4>গবেষণার বিষয়</h4>
<ul>
<li>যাচাইকৃত হিসাব বিবরণী, ঋণসুবিধার দলিল, জামানতের তথ্য ও আলোচনার জন্য অনুমোদন প্রস্তুত রাখা।</li>
<li>বাস্তবসম্মত পরিশোধ বা পুনর্গঠন বিকল্প মূল্যায়ন এবং প্রতিটি পক্ষের অবস্থান নথিভুক্ত করা।</li>
<li>অংশগ্রহণ অবহিত ও স্বেচ্ছামূলক রাখা এবং যেকোনো সমঝোতা যথাযথভাবে লিখিত করা।</li>
<li>বাংলাদেশ ব্যাংকের <a href="https://www.bb.org.bd/en/index.php/mediaroom/circular" target="_blank" rel="noopener noreferrer">প্রাসঙ্গিক সার্কুলার</a>, বিশেষ করে ২০২৬ সালের মধ্যস্থতাকারী প্রতিষ্ঠান তালিকাভুক্তির কাঠামো ও পরবর্তী নির্দেশনা যাচাই করা।</li>
</ul>
<p>২৯ নভেম্বর ২০২৬ তারিখে বাংলাদেশ ব্যাংক BRPD-2 সার্কুলার লেটার নং ১৯/২০২৬-এর অধীনে মধ্যস্থতাকারী প্রতিষ্ঠানের তালিকা প্রকাশ করে। সার্কুলারে পারস্পরিক লিখিত সম্মতি এবং বাংলাদেশ ব্যাংকের প্রযোজ্য নির্দেশনা অনুসারে মেডিয়েশন পরিচালনার কথা বলা হয়েছে। প্রতিটি পক্ষের উচিত প্রাসঙ্গিক সার্কুলার ও মামলাভিত্তিক আইনগত অবস্থান যাচাই করা।</p>
<p><em>পরিধি-সংক্রান্ত নোট: এটি একটি সম্পাদকীয় গবেষণা-সংক্ষিপ্তসার; মাঠপর্যায়ের মৌলিক গবেষণার প্রতিবেদন নয়। এটি সাধারণ তথ্যের জন্য, আইনি বা আর্থিক পরামর্শ নয়।</em></p>
HTML,
                ],
                [
                    'slug' => 'administrative-decision-making-and-public-accountability',
                    'category' => 'প্রশাসনিক আইন ও জবাবদিহি',
                    'title' => 'প্রশাসনিক সিদ্ধান্ত ও জনজবাবদিহি: নথিনির্ভর সম্পৃক্ততার পদ্ধতি',
                    'excerpt' => 'প্রশাসনিক প্রক্রিয়া, যুক্তিসমর্থিত আবেদন, সরকারি রেকর্ড, আইনসম্মত পর্যালোচনা ও দায়িত্বশীল প্রাতিষ্ঠানিক যোগাযোগ নিয়ে একটি গবেষণা-সংক্ষিপ্তসার।',
                    'seo_title' => 'প্রশাসনিক সিদ্ধান্ত ও জনজবাবদিহি | গবেষণা',
                    'seo_description' => 'বাংলাদেশে প্রশাসনিক সম্পৃক্ততা, জনজবাবদিহি ও আইনসম্মত পর্যালোচনার নথিনির্ভর পদ্ধতি।',
                    'body' => <<<'HTML'
<p>প্রশাসনিক সিদ্ধান্ত লাইসেন্স, নিবন্ধন, সরকারি সুবিধা, পরিদর্শন, ক্রয় ও ব্যবসায়িক কার্যক্রমকে প্রভাবিত করতে পারে। কোনো সিদ্ধান্তের ক্ষেত্রে সংশ্লিষ্ট কর্তৃপক্ষের আইনগত দায়িত্ব, প্রযোজ্য প্রক্রিয়া এবং প্রতিষ্ঠানের বক্তব্য সমর্থনের জন্য প্রয়োজনীয় রেকর্ড বোঝা গুরুত্বপূর্ণ।</p>
<h4>গবেষণার বিষয়</h4>
<ul>
<li>সিদ্ধান্তগ্রহণকারী, ক্ষমতা প্রদানকারী আইন বা বিধান, প্রক্রিয়াগত শর্ত ও পর্যালোচনার পথ শনাক্ত করা।</li>
<li>সম্পূর্ণ ও প্রামাণিক নথির ভিত্তিতে সংক্ষিপ্ত ঘটনার ধারাবিবরণী প্রস্তুত করা।</li>
<li>প্রযোজ্য ক্ষেত্রে <a href="https://bdlaws.minlaw.gov.bd/act-1011/act-chapter-print-2219.html" target="_blank" rel="noopener noreferrer">তথ্য অধিকার আইন, ২০০৯</a>-সহ আনুষ্ঠানিক তথ্যপ্রাপ্তির মাধ্যম ব্যবহার করা।</li>
<li>প্রশাসনিক পুনর্বিবেচনা, বিধিবদ্ধ আপিল, judicial review এবং আলোচনাভিত্তিক সমাধানের পার্থক্য বোঝা।</li>
</ul>
<p>কোন প্রতিকার উপযুক্ত হবে তা প্রযোজ্য আইন, সিদ্ধান্তের ধরন, তামাদির সময়সীমা ও ঘটনার ওপর নির্ভর করে। কোনো চ্যালেঞ্জ দায়েরের আগে সময়সীমা চিহ্নিত এবং যোগ্য আইনজীবীর মাধ্যমে নথি পর্যালোচনা করা জরুরি।</p>
<p><em>পরিধি-সংক্রান্ত নোট: এটি একটি সম্পাদকীয় গবেষণা-সংক্ষিপ্তসার; মাঠপর্যায়ের মৌলিক গবেষণার প্রতিবেদন নয়। এটি সাধারণ তথ্যের জন্য, আইনি পরামর্শ নয়।</em></p>
HTML,
                ],
                [
                    'slug' => 'ai-regulatory-intelligence-and-responsible-governance',
                    'category' => 'প্রযুক্তি ও সুশাসন',
                    'title' => 'AI ও Regulatory Intelligence: জননীতি-সম্পৃক্ততায় দায়িত্বশীল প্রযুক্তি',
                    'excerpt' => 'নিয়ন্ত্রক পর্যবেক্ষণ ও নীতিগত গবেষণায় AI ব্যবহারের পাশাপাশি গোপনীয়তা, তথ্যের নির্ভুলতা, ন্যায্যতা ও মানবিক জবাবদিহি রক্ষার কাঠামো।',
                    'seo_title' => 'AI ও Regulatory Intelligence | দায়িত্বশীল সুশাসন গবেষণা',
                    'seo_description' => 'নীতিগত গবেষণা ও নিয়ন্ত্রক পর্যবেক্ষণে দায়িত্বশীল AI ব্যবহারের নিয়ন্ত্রণব্যবস্থা সম্পর্কে জানুন।',
                    'body' => <<<'HTML'
<p>ডিজিটাল টুলসের মাধ্যমে নিয়ন্ত্রক প্রকাশনা পর্যবেক্ষণ, দলিল সংগঠিত করা, নীতিগত প্রস্তাব তুলনা এবং প্রাতিষ্ঠানিক সম্পৃক্ততার জন্য গবেষণা প্রস্তুত করা যায়। কৃত্রিম বুদ্ধিমত্তা কাজের গতি বাড়াতে পারে, তবে যথাযথ নিয়ন্ত্রণ ছাড়া ভুল সারাংশ, প্রেক্ষাপট বাদ পড়া বা গোপনীয় তথ্য প্রকাশের ঝুঁকিও তৈরি হয়।</p>
<h4>গবেষণার বিষয়</h4>
<ul>
<li>নিয়ন্ত্রক তথ্যের জন্য মূল উৎসের লিংক, প্রকাশের তারিখ ও সংস্করণ ইতিহাস সংরক্ষণ করা।</li>
<li>প্রতিটি আইনি বক্তব্য, সময়সীমা, উদ্ধৃতি ও সুপারিশ মানবীয় পর্যালোচনায় যাচাই করা।</li>
<li>গোপনীয়, ব্যক্তিগত, বাণিজ্যিকভাবে সংবেদনশীল এবং privilege-সুরক্ষিত তথ্যের নিরাপত্তা নিশ্চিত করা।</li>
<li><a href="https://www.unesco.org/ethics-ai/en/recommendation" target="_blank" rel="noopener noreferrer">UNESCO Recommendation on the Ethics of Artificial Intelligence</a>-এর স্বচ্ছতা, ন্যায্যতা, গোপনীয়তা ও মানবিক তদারকির নীতি বিবেচনা করা।</li>
</ul>
<p>AI পেশাগত বিচারবোধ ও অনুমোদিত সিদ্ধান্তগ্রহণের বিকল্প নয়; এটি সহায়ক উপকরণ। সংবেদনশীল জননীতি বা আইনি কাজে ব্যবহারের আগে সিস্টেমের ঝুঁকি, প্রবেশাধিকার, তথ্য সংরক্ষণ ও জবাবদিহির কাঠামো মূল্যায়ন করা উচিত।</p>
<p><em>পরিধি-সংক্রান্ত নোট: এটি একটি সম্পাদকীয় গবেষণা-সংক্ষিপ্তসার; মাঠপর্যায়ের মৌলিক গবেষণার প্রতিবেদন নয়। এটি সাধারণ তথ্যের জন্য, আইনি বা প্রযুক্তিগত পরামর্শ নয়।</em></p>
HTML,
                ],
                [
                    'slug' => 'commercial-dispute-prevention-and-contractual-resolution',
                    'category' => 'বাণিজ্যিক বিরোধ নিষ্পত্তি',
                    'title' => 'বাণিজ্যিক বিরোধ প্রতিরোধ: চুক্তির কাঠামো, আলোচনা ও সমাধান পরিকল্পনা',
                    'excerpt' => 'স্পষ্ট চুক্তি, ধাপে ধাপে বিরোধ উত্থাপন, আলোচনা প্রস্তুতি এবং কার্যকর dispute-resolution clause-এর মাধ্যমে বাণিজ্যিক বিরোধ প্রতিরোধের ব্যবহারিক কাঠামো।',
                    'seo_title' => 'বাণিজ্যিক বিরোধ প্রতিরোধ ও সমাধান পরিকল্পনা | গবেষণা',
                    'seo_description' => 'বাণিজ্যিক সম্পর্কের জন্য চুক্তি প্রস্তুতি, আলোচনা এবং বিরোধ নিষ্পত্তি পরিকল্পনা সম্পর্কে জানুন।',
                    'body' => <<<'HTML'
<p>অনেক বাণিজ্যিক বিরোধ জটিল হয়ে ওঠে কারণ চুক্তিতে ঝুঁকি বণ্টন, কাজের প্রমাণ বা সমস্যা দেখা দিলে করণীয় স্পষ্ট থাকে না। বিরোধ শুরু হওয়ার আগেই পরিকল্পনা করলে ব্যবসায়িক সম্পর্ক রক্ষা এবং কার্যক্রমে বিঘ্ন ঘটলে সিদ্ধান্ত নেওয়া সহজ হতে পারে।</p>
<h4>গবেষণার বিষয়</h4>
<ul>
<li>কাজের পরিধি, মাইলস্টোন, অর্থপ্রদানের শর্ত, পরিবর্তন নিয়ন্ত্রণ ও নোটিশের বিধান স্পষ্ট করা।</li>
<li>প্রয়োজনে operational discussion থেকে senior negotiation, mediation বা arbitration-এ যাওয়ার ধাপ নির্ধারণ করা।</li>
<li>লেনদেন, পক্ষ, seat, governing law ও enforcement প্রয়োজন অনুযায়ী বিরোধ নিষ্পত্তির ফোরাম নির্বাচন করা।</li>
<li><a href="https://bdlaws.minlaw.gov.bd/act-print-850.html" target="_blank" rel="noopener noreferrer">সালিস আইন, ২০০১</a> এবং লিখিত arbitration agreement-এর বিধান পর্যালোচনা করা।</li>
</ul>
<p>সব চুক্তির জন্য একই dispute-resolution clause উপযুক্ত নয়। বিশেষ করে আন্তঃসীমান্ত প্রয়োগ, জরুরি প্রতিকার, গোপনীয়তা বা একাধিক চুক্তি জড়িত থাকলে চুক্তি স্বাক্ষরের আগে নির্দিষ্ট আইনি পরামর্শ নেওয়া প্রয়োজন।</p>
<p><em>পরিধি-সংক্রান্ত নোট: এটি একটি সম্পাদকীয় গবেষণা-সংক্ষিপ্তসার; মাঠপর্যায়ের মৌলিক গবেষণার প্রতিবেদন নয়। এটি সাধারণ তথ্যের জন্য, আইনি পরামর্শ নয়।</em></p>
HTML,
                ],
            ],
        ];

        DB::transaction(function () use ($publications): void {
            foreach ($publications as $locale => $entries) {
                foreach ($entries as $index => $publication) {
                    ContentEntry::query()->firstOrCreate(
                        [
                            'content_type' => 'publication',
                            'locale' => $locale,
                            'slug' => $publication['slug'],
                        ],
                        [
                            'title' => $publication['title'],
                            'excerpt' => $publication['excerpt'],
                            'body' => $publication['body'],
                            'status' => 'draft',
                            'seo_title' => $publication['seo_title'],
                            'seo_description' => $publication['seo_description'],
                            'metadata' => [
                                'category' => $publication['category'],
                                'publication_type' => 'Research Brief',
                                'display_order' => $index + 1,
                            ],
                            'created_by' => null,
                            'updated_by' => null,
                            'published_at' => null,
                        ],
                    );
                }
            }
        });
    }
}
