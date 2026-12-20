<?php

namespace Database\\Seeders;

use App\\Models\\ContentEntry;
use Illuminate\\Database\\Seeder;
use Illuminate\\Support\\Facades\\DB;

class AdrPanelMemberSampleSeeder extends Seeder
{
    /**
     * Seed illustrative ADR Panel profiles in English and Bengali.
     *
     * These profiles are intentionally Draft and use generic sample identities.
     * Replace them with verified member details and obtain consent before publishing.
     * Existing CMS entries are never overwritten when this seeder is rerun.
     */
    public function run(): void
    {
        $members = [
            'en' => [
                [
                    'slug' => 'sample-adr-panel-member-01',
                    'title' => 'Sample ADR Panel Member 01',
                    'position' => 'Senior Mediator — Banking & Finance (Sample Profile)',
                    'excerpt' => 'Illustrative profile for a future banking and finance mediation specialist.',
                    'body' => 'DEMONSTRATION PROFILE — This is not a real person or a verified professional biography. Replace this text with the member’s approved biography, verified qualifications, relevant experience and areas of practice. Obtain written consent and complete conflict-of-interest checks before publication.',
                    'panel_number' => 1,
                    'display_order' => 1,
                ],
                [
                    'slug' => 'sample-adr-panel-member-02',
                    'title' => 'Sample ADR Panel Member 02',
                    'position' => 'Legal & Institutional Disputes (Sample Profile)',
                    'excerpt' => 'Illustrative profile for a future legal and institutional mediation specialist.',
                    'body' => 'DEMONSTRATION PROFILE — This is not a real person or a verified professional biography. Add the approved member biography, verified legal or professional qualifications, institutional dispute experience and practice areas. Confirm written consent and conflict disclosures before publication.',
                    'panel_number' => 1,
                    'display_order' => 2,
                ],
                [
                    'slug' => 'sample-adr-panel-member-03',
                    'title' => 'Sample ADR Panel Member 03',
                    'position' => 'Commercial & Contractual Disputes (Sample Profile)',
                    'excerpt' => 'Illustrative profile for a future commercial and contractual mediation specialist.',
                    'body' => 'DEMONSTRATION PROFILE — This is not a real person or a verified professional biography. Replace with approved details of commercial mediation experience, relevant credentials and areas of expertise. Do not publish until identity, qualifications, consent and impartiality have been checked.',
                    'panel_number' => 1,
                    'display_order' => 3,
                ],
                [
                    'slug' => 'sample-adr-panel-member-04',
                    'title' => 'Sample ADR Panel Member 04',
                    'position' => 'Banking Operations & Recovery (Sample Profile)',
                    'excerpt' => 'Illustrative profile for a future banking operations and recovery mediation specialist.',
                    'body' => 'DEMONSTRATION PROFILE — This is not a real person or a verified professional biography. Insert verified career history, banking or financial-sector experience and approved qualifications. Obtain the member’s consent and complete conflict-of-interest review before publication.',
                    'panel_number' => 2,
                    'display_order' => 1,
                ],
                [
                    'slug' => 'sample-adr-panel-member-05',
                    'title' => 'Sample ADR Panel Member 05',
                    'position' => 'Corporate & Commercial Mediation (Sample Profile)',
                    'excerpt' => 'Illustrative profile for a future corporate and commercial mediation specialist.',
                    'body' => 'DEMONSTRATION PROFILE — This is not a real person or a verified professional biography. Replace with an approved biography and verified corporate, commercial or dispute-resolution credentials. Publish only after consent and impartiality checks are documented.',
                    'panel_number' => 2,
                    'display_order' => 2,
                ],
                [
                    'slug' => 'sample-adr-panel-member-06',
                    'title' => 'Sample ADR Panel Member 06',
                    'position' => 'Negotiation & Facilitation (Sample Profile)',
                    'excerpt' => 'Illustrative profile for a future negotiation and facilitation specialist.',
                    'body' => 'DEMONSTRATION PROFILE — This is not a real person or a verified professional biography. Add verified negotiation, facilitation or mediation experience and approved credentials. Confirm identity, written consent and conflict disclosures before making this profile public.',
                    'panel_number' => 2,
                    'display_order' => 3,
                ],
            ],
            'bn' => [
                [
                    'slug' => 'sample-adr-panel-member-01',
                    'title' => 'নমুনা ADR প্যানেল সদস্য ০১',
                    'position' => 'সিনিয়র মেডিয়েটর — ব্যাংকিং ও ফাইন্যান্স (নমুনা প্রোফাইল)',
                    'excerpt' => 'ভবিষ্যৎ ব্যাংকিং ও ফাইন্যান্স মেডিয়েশন বিশেষজ্ঞের জন্য একটি নমুনা প্রোফাইল।',
                    'body' => 'নমুনা প্রোফাইল — এটি কোনো বাস্তব ব্যক্তি বা যাচাইকৃত পেশাগত জীবনী নয়। প্রকাশের আগে সদস্যের অনুমোদিত পরিচিতি, যাচাইকৃত শিক্ষাগত ও পেশাগত যোগ্যতা, প্রাসঙ্গিক অভিজ্ঞতা এবং কাজের ক্ষেত্র যুক্ত করুন। লিখিত সম্মতি ও স্বার্থের সংঘাত যাচাই সম্পন্ন না করে প্রকাশ করবেন না।',
                    'panel_number' => 1,
                    'display_order' => 1,
                ],
                [
                    'slug' => 'sample-adr-panel-member-02',
                    'title' => 'নমুনা ADR প্যানেল সদস্য ০২',
                    'position' => 'আইন ও প্রাতিষ্ঠানিক বিরোধ (নমুনা প্রোফাইল)',
                    'excerpt' => 'ভবিষ্যৎ আইন ও প্রাতিষ্ঠানিক বিরোধ নিষ্পত্তি বিশেষজ্ঞের জন্য নমুনা প্রোফাইল।',
                    'body' => 'নমুনা প্রোফাইল — এটি কোনো বাস্তব ব্যক্তি বা যাচাইকৃত পেশাগত জীবনী নয়। সদস্যের অনুমোদিত পরিচিতি, যাচাইকৃত আইনগত বা পেশাগত যোগ্যতা, প্রাতিষ্ঠানিক বিরোধে অভিজ্ঞতা এবং কাজের ক্ষেত্র যুক্ত করুন। লিখিত সম্মতি ও স্বার্থের সংঘাত সংক্রান্ত ঘোষণা যাচাইয়ের পর প্রকাশ করুন।',
                    'panel_number' => 1,
                    'display_order' => 2,
                ],
                [
                    'slug' => 'sample-adr-panel-member-03',
                    'title' => 'নমুনা ADR প্যানেল সদস্য ০৩',
                    'position' => 'বাণিজ্যিক ও চুক্তিগত বিরোধ (নমুনা প্রোফাইল)',
                    'excerpt' => 'ভবিষ্যৎ বাণিজ্যিক ও চুক্তিগত মেডিয়েশন বিশেষজ্ঞের জন্য একটি নমুনা প্রোফাইল।',
                    'body' => 'নমুনা প্রোফাইল — এটি কোনো বাস্তব ব্যক্তি বা যাচাইকৃত পেশাগত জীবনী নয়। বাণিজ্যিক মেডিয়েশনের অনুমোদিত অভিজ্ঞতা, প্রাসঙ্গিক সনদ এবং বিশেষজ্ঞতার ক্ষেত্র যুক্ত করুন। পরিচয়, যোগ্যতা, সম্মতি ও নিরপেক্ষতা যাচাই না করে প্রকাশ করবেন না।',
                    'panel_number' => 1,
                    'display_order' => 3,
                ],
                [
                    'slug' => 'sample-adr-panel-member-04',
                    'title' => 'নমুনা ADR প্যানেল সদস্য ০৪',
                    'position' => 'ব্যাংকিং কার্যক্রম ও ঋণ পুনরুদ্ধার (নমুনা প্রোফাইল)',
                    'excerpt' => 'ভবিষ্যৎ ব্যাংকিং কার্যক্রম ও ঋণ পুনরুদ্ধার মেডিয়েশন বিশেষজ্ঞের জন্য নমুনা প্রোফাইল।',
                    'body' => 'নমুনা প্রোফাইল — এটি কোনো বাস্তব ব্যক্তি বা যাচাইকৃত পেশাগত জীবনী নয়। যাচাইকৃত কর্মজীবন, ব্যাংকিং বা আর্থিক খাতের অভিজ্ঞতা এবং অনুমোদিত যোগ্যতা যুক্ত করুন। প্রকাশের আগে সদস্যের সম্মতি নিন এবং স্বার্থের সংঘাত যাচাই করুন।',
                    'panel_number' => 2,
                    'display_order' => 1,
                ],
                [
                    'slug' => 'sample-adr-panel-member-05',
                    'title' => 'নমুনা ADR প্যানেল সদস্য ০৫',
                    'position' => 'কর্পোরেট ও বাণিজ্যিক মেডিয়েশন (নমুনা প্রোফাইল)',
                    'excerpt' => 'ভবিষ্যৎ কর্পোরেট ও বাণিজ্যিক মেডিয়েশন বিশেষজ্ঞের জন্য নমুনা প্রোফাইল।',
                    'body' => 'নমুনা প্রোফাইল — এটি কোনো বাস্তব ব্যক্তি বা যাচাইকৃত পেশাগত জীবনী নয়। অনুমোদিত জীবনী এবং কর্পোরেট, বাণিজ্যিক বা বিরোধ নিষ্পত্তি সংশ্লিষ্ট যাচাইকৃত যোগ্যতা যুক্ত করুন। সম্মতি ও নিরপেক্ষতা যাচাই নথিভুক্ত হওয়ার পরই প্রকাশ করুন।',
                    'panel_number' => 2,
                    'display_order' => 2,
                ],
                [
                    'slug' => 'sample-adr-panel-member-06',
                    'title' => 'নমুনা ADR প্যানেল সদস্য ০৬',
                    'position' => 'আলোচনা ও সমন্বয় (নমুনা প্রোফাইল)',
                    'excerpt' => 'ভবিষ্যৎ আলোচনা ও সমন্বয় বিশেষজ্ঞের জন্য একটি নমুনা প্রোফাইল।',
                    'body' => 'নমুনা প্রোফাইল — এটি কোনো বাস্তব ব্যক্তি বা যাচাইকৃত পেশাগত জীবনী নয়। আলোচনা, সমন্বয় বা মেডিয়েশন সংশ্লিষ্ট যাচাইকৃত অভিজ্ঞতা ও অনুমোদিত যোগ্যতা যুক্ত করুন। প্রকাশের আগে পরিচয়, লিখিত সম্মতি ও স্বার্থের সংঘাত যাচাই করুন।',
                    'panel_number' => 2,
                    'display_order' => 3,
                ],
            ],
        ];

        DB::transaction(function () use ($members): void {
            foreach ($members as $locale => $entries) {
                foreach ($entries as $member) {
                    ContentEntry::query()->firstOrCreate(
                        [
                            'content_type' => 'panel_member',
                            'locale' => $locale,
                            'slug' => $member['slug'],
                        ],
                        [
                            'title' => $member['title'],
                            'excerpt' => $member['excerpt'],
                            'body' => $member['body'],
                            'status' => 'draft',
                            'metadata' => [
                                'position' => $member['position'],
                                'panel_number' => $member['panel_number'],
                                'display_order' => $member['display_order'],
                                'photo_url' => null,
                                'linkedin_url' => null,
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
