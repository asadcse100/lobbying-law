import Image from "next/image";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/locale";

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

const members = [
  ["BRIT Robin", "Chairman", "brit-robin.jpg"],
  ["Brigadier General S M Shamsul Salekin", "Managing Director", "brigadier-shamsul-salekin.jpg"],
  ["Md Rashed Ali", "Director – Media and Communications", "md-rashed-ali.jpg"],
  ["Md. Harun-Or-Rashid", "Director – Government Affairs & Lobbying", "md-harun-or-rashid.jpg"],
  ["Ramis Maliyat Sreonty", "Director – Legal Technology & Research", "ramis-maliyat-sreonty.jpg"],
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
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";
  return <div className="inner-page">
    <section className="inner-hero"><span className="section-index">THE COMPANY / BOARD & TEAM</span><h1>{bn ? "আমাদের নেতৃত্ব ও টিম" : "Leadership and team"}</h1><p>{bn ? "Lobbying and The Law-এর বর্তমান ওয়েবসাইটে প্রকাশিত নেতৃত্ব, উপদেষ্টা ও পেশাগত টিমের পরিচিতি।" : "Leadership, advisers and professional team profiles currently published on the Lobbying and The Law website."}</p></section>
    <section className="section-block team-section"><div className="team-intro"><span className="section-index">01 / PEOPLE</span><h2>{bn ? "বহুবিষয়ক অভিজ্ঞতার সমন্বয়" : "A multidisciplinary team"}</h2><p>{bn ? "এই তালিকা কোম্পানির বিদ্যমান public team roster থেকে নেওয়া। পদবি বা সদস্য পরিবর্তন হলে admin-approved update প্রয়োজন। এটি ADR mediator panel-এর তালিকা নয়।" : "This roster is carried forward from the company's existing public team listing. Any title or membership change requires an approved update. This is not the ADR mediator panel."}</p></div>
      <div className="team-grid">{members.map(([name, role, photo]) => <article className="team-card" key={name}><div className="team-photo"><Image src={"https://lobbyingandlaw.com/images/team/" + photo} alt={name} width={480} height={480} sizes="(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 25vw" /></div><div className="team-copy"><h3>{name}</h3><p>{role}</p></div></article>)}</div>
    </section>
  </div>;
}
