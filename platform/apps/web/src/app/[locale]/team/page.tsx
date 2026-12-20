import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedPeople from "@/components/published-people";
import ProfessionalTeamDirectory from "@/components/professional-team-directory";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }


export default async function TeamPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">THE COMPANY / TEAM</span><h1>{bn ? "আমাদের পেশাগত টিম" : "Our professional team"}</h1><p>{bn ? "বোর্ডের বাইরে কোম্পানির উপদেষ্টা, counsel ও professional staff-এর পরিচিতি।" : "Profiles of the company's advisers, counsel and professional staff, shown separately from the Board."}</p></section>
    <section className="section-block team-section"><div className="team-intro"><span className="section-index">01 / PEOPLE</span><h2>{bn ? "বহুবিষয়ক অভিজ্ঞতার সমন্বয়" : "A multidisciplinary team"}</h2><p>{bn ? "এই তালিকা কোম্পানির বিদ্যমান public roster থেকে নেওয়া। আপডেট অনুমোদিত তথ্যের ভিত্তিতে পরিচালিত হবে। এটি প্রকাশিত মধ্যস্থতাকারী প্যানেলের তালিকা নয়।" : "This roster is carried forward from the company's existing public listing. Updates should reflect approved information. This is not the published mediation panel."}</p></div>
      <ProfessionalTeamDirectory locale={locale} />
    </section>
    <section className="section-block"><div className="section-heading"><div><span className="section-index">02 / CURRENTLY PUBLISHED</span><h2>{bn ? "অতিরিক্ত টিম প্রোফাইল" : "Additional team profiles"}</h2></div><p>{bn ? "Admin-approved profile এখানে প্রকাশ করা যাবে।" : "Additional admin-approved profiles can be published here."}</p></div>
      <PublishedPeople locale={locale} type="team_member" emptyTitle={bn ? "নতুন প্রোফাইল নেই" : "No additional profiles published"} emptyDescription={bn ? "Admin Panel → CMS & Content থেকে Team profile যোগ করুন।" : "Add Team profiles from Admin Panel → CMS & Content."} />
    </section>
  </div>;
}
