<?php

namespace Database\\Seeders;

use App\\Models\\ContentEntry;
use Illuminate\\Database\\Seeder;
use Illuminate\\Support\\Facades\\DB;

class OrganogramSampleSeeder extends Seeder
{
    /**
     * Seed an illustrative company organogram in English and Bengali.
     *
     * Entries are intentionally created as Drafts. Review the proposed
     * structure and publish each entry from Admin Panel -> CMS & Content.
     * Existing entries are never overwritten when this seeder is rerun.
     */
    public function run(): void
    {
        $samples = [
            'en' => [
                [
                    'slug' => 'board-of-directors',
                    'title' => 'Board of Directors',
                    'excerpt' => 'Illustrative governing body responsible for strategic direction and corporate oversight.',
                    'body' => 'Sample position: provides strategic leadership, corporate oversight and governance supervision.',
                    'position' => 'Board',
                    'department' => 'Corporate Governance',
                    'parent_slug' => null,
                    'display_order' => 1,
                ],
                [
                    'slug' => 'managing-director-ceo',
                    'title' => 'Managing Director & CEO',
                    'excerpt' => 'Illustrative executive leadership role responsible for the company’s overall operations and strategy execution.',
                    'body' => 'Sample position: leads the executive function and coordinates the company’s departments.',
                    'position' => 'Managing Director & Chief Executive Officer',
                    'department' => 'Executive Management',
                    'parent_slug' => 'board-of-directors',
                    'display_order' => 1,
                ],
                [
                    'slug' => 'mediation-services',
                    'title' => 'Mediation & ADR Services',
                    'excerpt' => 'Illustrative department overseeing mediation administration, case coordination and panel operations.',
                    'body' => 'Sample department: coordinates mediation intake, case administration, mediator appointments and hearing schedules.',
                    'position' => 'Head of Mediation Services',
                    'department' => 'Mediation & ADR',
                    'parent_slug' => 'managing-director-ceo',
                    'display_order' => 1,
                ],
                [
                    'slug' => 'corporate-legal-advisory',
                    'title' => 'Corporate & Legal Advisory',
                    'excerpt' => 'Illustrative department for corporate advisory, legal research and regulatory support.',
                    'body' => 'Sample department: supports corporate advisory, legal research, regulatory analysis and institutional assignments.',
                    'position' => 'Head of Corporate & Legal Advisory',
                    'department' => 'Corporate & Legal',
                    'parent_slug' => 'managing-director-ceo',
                    'display_order' => 2,
                ],
                [
                    'slug' => 'finance-accounts',
                    'title' => 'Finance & Accounts',
                    'excerpt' => 'Illustrative department responsible for financial control, accounts and management reporting.',
                    'body' => 'Sample department: oversees budgeting, accounting, financial controls, invoicing and management reports.',
                    'position' => 'Head of Finance & Accounts',
                    'department' => 'Finance',
                    'parent_slug' => 'managing-director-ceo',
                    'display_order' => 3,
                ],
                [
                    'slug' => 'administration-human-resources',
                    'title' => 'Administration & Human Resources',
                    'excerpt' => 'Illustrative department overseeing office administration, people operations and internal support.',
                    'body' => 'Sample department: manages human resources, recruitment coordination, office administration and internal policies.',
                    'position' => 'Head of Administration & HR',
                    'department' => 'Administration & Human Resources',
                    'parent_slug' => 'managing-director-ceo',
                    'display_order' => 4,
                ],
                [
                    'slug' => 'technology-digital-services',
                    'title' => 'Technology & Digital Services',
                    'excerpt' => 'Illustrative department responsible for digital platforms, information systems and technical support.',
                    'body' => 'Sample department: maintains the company’s digital services, website, internal systems and technology operations.',
                    'position' => 'Head of Technology',
                    'department' => 'Technology',
                    'parent_slug' => 'managing-director-ceo',
                    'display_order' => 5,
                ],
                [
                    'slug' => 'company-secretariat',
                    'title' => 'Company Secretariat',
                    'excerpt' => 'Illustrative function supporting board administration, statutory records and corporate governance documentation.',
                    'body' => 'Sample function: coordinates board documentation, statutory records, meeting administration and governance filings.',
                    'position' => 'Company Secretary',
                    'department' => 'Company Secretariat',
                    'parent_slug' => 'managing-director-ceo',
                    'display_order' => 6,
                ],
            ],
            'bn' => [
                [
                    'slug' => 'board-of-directors',
                    'title' => 'পরিচালনা পর্ষদ',
                    'excerpt' => 'কোম্পানির কৌশলগত দিকনির্দেশনা ও প্রাতিষ্ঠানিক তদারকির দায়িত্বে একটি নমুনা পরিচালনা কাঠামো।',
                    'body' => 'নমুনা দায়িত্ব: কৌশলগত নেতৃত্ব, প্রাতিষ্ঠানিক তদারকি এবং সুশাসন নিশ্চিত করা।',
                    'position' => 'পরিচালনা পর্ষদ',
                    'department' => 'কর্পোরেট গভর্ন্যান্স',
                    'parent_slug' => null,
                    'display_order' => 1,
                ],
                [
                    'slug' => 'managing-director-ceo',
                    'title' => 'ব্যবস্থাপনা পরিচালক ও প্রধান নির্বাহী কর্মকর্তা',
                    'excerpt' => 'কোম্পানির সার্বিক কার্যক্রম পরিচালনা ও কৌশল বাস্তবায়নের জন্য একটি নমুনা নির্বাহী পদ।',
                    'body' => 'নমুনা দায়িত্ব: নির্বাহী কার্যক্রম পরিচালনা এবং কোম্পানির বিভিন্ন বিভাগের মধ্যে সমন্বয় করা।',
                    'position' => 'ব্যবস্থাপনা পরিচালক ও প্রধান নির্বাহী কর্মকর্তা',
                    'department' => 'নির্বাহী ব্যবস্থাপনা',
                    'parent_slug' => 'board-of-directors',
                    'display_order' => 1,
                ],
                [
                    'slug' => 'mediation-services',
                    'title' => 'মেডিয়েশন ও ADR সার্ভিসেস',
                    'excerpt' => 'মেডিয়েশন প্রশাসন, কেস সমন্বয় এবং প্যানেল পরিচালনার জন্য একটি নমুনা বিভাগ।',
                    'body' => 'নমুনা দায়িত্ব: মেডিয়েশন আবেদন গ্রহণ, কেস প্রশাসন, Mediator নিয়োগ এবং শুনানির সময়সূচি সমন্বয় করা।',
                    'position' => 'মেডিয়েশন সার্ভিসেস প্রধান',
                    'department' => 'মেডিয়েশন ও ADR',
                    'parent_slug' => 'managing-director-ceo',
                    'display_order' => 1,
                ],
                [
                    'slug' => 'corporate-legal-advisory',
                    'title' => 'কর্পোরেট ও লিগ্যাল অ্যাডভাইজরি',
                    'excerpt' => 'কর্পোরেট পরামর্শ, আইনি গবেষণা এবং নিয়ন্ত্রক সহায়তার জন্য একটি নমুনা বিভাগ।',
                    'body' => 'নমুনা দায়িত্ব: কর্পোরেট পরামর্শ, আইনি গবেষণা, নিয়ন্ত্রক বিশ্লেষণ এবং প্রাতিষ্ঠানিক দায়িত্বে সহায়তা করা।',
                    'position' => 'কর্পোরেট ও লিগ্যাল অ্যাডভাইজরি প্রধান',
                    'department' => 'কর্পোরেট ও লিগ্যাল',
                    'parent_slug' => 'managing-director-ceo',
                    'display_order' => 2,
                ],
                [
                    'slug' => 'finance-accounts',
                    'title' => 'ফাইন্যান্স ও অ্যাকাউন্টস',
                    'excerpt' => 'আর্থিক নিয়ন্ত্রণ, হিসাবরক্ষণ এবং ব্যবস্থাপনা প্রতিবেদন প্রস্তুতের জন্য একটি নমুনা বিভাগ।',
                    'body' => 'নমুনা দায়িত্ব: বাজেট, হিসাবরক্ষণ, আর্থিক নিয়ন্ত্রণ, ইনভয়েস এবং ব্যবস্থাপনা প্রতিবেদন তদারকি করা।',
                    'position' => 'ফাইন্যান্স ও অ্যাকাউন্টস প্রধান',
                    'department' => 'অর্থ ও হিসাব',
                    'parent_slug' => 'managing-director-ceo',
                    'display_order' => 3,
                ],
                [
                    'slug' => 'administration-human-resources',
                    'title' => 'প্রশাসন ও মানবসম্পদ',
                    'excerpt' => 'অফিস প্রশাসন, মানবসম্পদ ব্যবস্থাপনা এবং অভ্যন্তরীণ সহায়তার জন্য একটি নমুনা বিভাগ।',
                    'body' => 'নমুনা দায়িত্ব: মানবসম্পদ, নিয়োগ সমন্বয়, অফিস প্রশাসন এবং অভ্যন্তরীণ নীতিমালা পরিচালনা করা।',
                    'position' => 'প্রশাসন ও মানবসম্পদ বিভাগের প্রধান',
                    'department' => 'প্রশাসন ও মানবসম্পদ',
                    'parent_slug' => 'managing-director-ceo',
                    'display_order' => 4,
                ],
                [
                    'slug' => 'technology-digital-services',
                    'title' => 'টেকনোলজি ও ডিজিটাল সার্ভিসেস',
                    'excerpt' => 'ডিজিটাল প্ল্যাটফর্ম, তথ্যপ্রযুক্তি ব্যবস্থা এবং প্রযুক্তিগত সহায়তার জন্য একটি নমুনা বিভাগ।',
                    'body' => 'নমুনা দায়িত্ব: কোম্পানির ডিজিটাল সার্ভিস, ওয়েবসাইট, অভ্যন্তরীণ সফটওয়্যার এবং প্রযুক্তি কার্যক্রম পরিচালনা করা।',
                    'position' => 'প্রযুক্তি বিভাগের প্রধান',
                    'department' => 'প্রযুক্তি',
                    'parent_slug' => 'managing-director-ceo',
                    'display_order' => 5,
                ],
                [
                    'slug' => 'company-secretariat',
                    'title' => 'কোম্পানি সচিবালয়',
                    'excerpt' => 'বোর্ড প্রশাসন, বিধিবদ্ধ নথি এবং কর্পোরেট গভর্ন্যান্স সংক্রান্ত দলিলপত্রের জন্য একটি নমুনা কার্যক্রম।',
                    'body' => 'নমুনা দায়িত্ব: বোর্ডের নথিপত্র, বিধিবদ্ধ রেকর্ড, সভা পরিচালনা এবং গভর্ন্যান্স সংক্রান্ত ফাইলিং সমন্বয় করা।',
                    'position' => 'কোম্পানি সচিব',
                    'department' => 'কোম্পানি সচিবালয়',
                    'parent_slug' => 'managing-director-ceo',
                    'display_order' => 6,
                ],
            ],
        ];

        DB::transaction(function () use ($samples): void {
            foreach ($samples as $locale => $entries) {
                foreach ($entries as $entry) {
                    ContentEntry::query()->firstOrCreate(
                        [
                            'content_type' => 'organogram',
                            'locale' => $locale,
                            'slug' => $entry['slug'],
                        ],
                        [
                            'title' => $entry['title'],
                            'excerpt' => $entry['excerpt'],
                            'body' => $entry['body'],
                            'status' => 'draft',
                            'metadata' => [
                                'position' => $entry['position'],
                                'department' => $entry['department'],
                                'parent_slug' => $entry['parent_slug'],
                                'display_order' => $entry['display_order'],
                                'photo_url' => null,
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
