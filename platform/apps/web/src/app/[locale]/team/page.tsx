import Image from "next/image";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";
import PublishedContent from "@/components/published-content";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

const members = [
  ["MD Fariduzzaman", "Company Secretary", "md-fariduzzaman.jpg"],
  ["Senior Advocate Alhaj Shah Md. Khasruzzaman", "Adviser – International Arbitration & Litigation", "shah-md-khasruzzaman.jpg"],
  ["A B M Ziauddin", "Adviser – Government Affairs & Lobbying", "abm-ziauddin.jpg"],
  ["Md. Ruhul Amin Khondker", "Adviser – Judicial & Contractual Affairs", "md-ruhul-amin-khondker.jpg"],
  ["Md. Abdur Rob Howlader", "Adviser – Judicial Affairs", "md-abdur-rob-howlader.jpg"],
  ["Dr. Md. Abdur Rahman", "Adviser – Financial Remediation & Asset Recovery", "dr-md-abdur-rahman.jpg"],
  ["Senior Advocate Mohammad Ali Azam", "Adviser – Corporate & Regulatory Affairs", "mohammad-ali-azam.jpg"],
  ["Mohammad Fakruddin Ahmed", "Counsel – Government Affairs & Lobbying", "mohammad-fakruddin-ahmed.jpg"],
  ["Mir Fakruddin", "Counsel – Financial Remediation & Asset Recovery", "mir-fakruddin.jpg"],
  ["Advocate Nahid Farzana Mukti", "Counsel – Litigation & Dispute Resolution", "nahid-farzana-mukti.jpg"],
  ["Advocate Ali Ahsan Mullah", "Counsel – Corporate & Regulatory Affairs", "ali-ahsan-mullah.jpg"],
  ["Barrister Wakid B Azad", "Chief Communication Officer", "wakid-b-azad.jpg"],
  ["Abdullah Kamal", "Personal Officer to The Chairman", "abdullah-kamal.jpg"],
  ["Nusrat Sharmin Mouri", "Head of Human Resources & Administration", "nusrat-sharmin-mouri.jpg"],
  ["Saydujjaman Shamim", "Head of IT", "saydujjaman-shamim.jpg"],
  ["Md. Masudur Rahman", "Executive – Litigation Support & Legal Documentation", "md-masudur-rahman.jpg"],
  ["Advocate Kamal Hossain Miah", "Executive – Legal Documentation & Compliance", "kamal-hossain-miah.jpg"],
  ["Tarun Kumar Biswas", "Foreign Trade Operations Officer", "tarun-kumar-biswas.jpg"],
  ["Ahammed Hossain Babu", "Media Coordinator", "ahammed-hossain-babu.jpg"],
  ["Mamonoor Rashid", "Accounts Manager", "mamonoor-rashid.jpg"],
  ["Md. Sulaiman", "Executive, Case Management", "md-sulaiman.jpg"],
  ["Jahidul Hoque Talukder", "Executive – Legal Research & Drafting Support", "jahidul-hoque-talukder.jpg"],
  ["Md Asaduzzaman", "Senior Software Engineer", "md-asaduzzaman.jpg"],
  ["Mohammad Rifat Hossain", "Procurement Specialist – Tender & Compliance", "mohammad-rifat-hossain.jpg"],
] as const;

export default async function TeamPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!isLocale(locale)) notFound(); const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">THE COMPANY / TEAM</span><h1>{bn ? "আমাদের পেশাগত টিম" : "Our professional team"}</h1><p>{bn ? "বোর্ডের বাইরে কোম্পানির উপদেষ্টা, counsel ও professional staff-এর পরিচিতি।" : "Profiles of the company's advisers, counsel and professional staff, shown separately from the Board."}</p></section>
    <section className="section-block team-section"><div className="team-intro"><span className="section-index">01 / PEOPLE</span><h2>{bn ? "বহুবিষয়ক অভিজ্ঞতার সমন্বয়" : "A multidisciplinary team"}</h2><p>{bn ? "এই তালিকা কোম্পানির বিদ্যমান public roster থেকে নেওয়া। আপডেট অনুমোদিত তথ্যের ভিত্তিতে পরিচালিত হবে। এটি ADR mediator panel-এর তালিকা নয়।" : "This roster is carried forward from the company's existing public listing. Updates should reflect approved information. This is not the ADR mediator panel."}</p></div>
      <div className="team-grid">{members.map(([name, role, photo]) => <article className="team-card" key={name}><div className="team-photo"><Image src={"https://lobbyingandlaw.com/images/team/" + photo} alt={name} width={480} height={480} sizes="(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 25vw" /></div><div className="team-copy"><h3>{name}</h3><p>{role}</p></div></article>)}</div>
    </section>
    <section className="section-block"><div className="section-heading"><div><span className="section-index">02 / CURRENTLY PUBLISHED</span><h2>{bn ? "অতিরিক্ত টিম প্রোফাইল" : "Additional team profiles"}</h2></div><p>{bn ? "Admin-approved profile এখানে প্রকাশ করা যাবে।" : "Additional admin-approved profiles can be published here."}</p></div>
      <PublishedContent locale={locale} type="team_member" emptyTitle={bn ? "নতুন প্রোফাইল নেই" : "No additional profiles published"} emptyDescription={bn ? "Admin Panel → CMS & Content থেকে Team profile যোগ করুন।" : "Add Team profiles from Admin Panel → CMS & Content."} />
    </section>
  </div>;
}
