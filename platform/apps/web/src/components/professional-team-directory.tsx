"use client";

import { useState } from "react";
import type { Locale } from "@/lib/locale";
import PeopleAvatar from "@/components/people-avatar";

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

export default function ProfessionalTeamDirectory({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [selected, setSelected] = useState<(typeof members)[number] | null>(null);

  return (
    <>
      <div className="people-card-grid">
        {members.map(([name, role, photo]) => (
          <article className="people-card" key={name}>
            <div className="people-card-top">
              <PeopleAvatar name={name} src={"/images/team/" + photo} size={112} sizes="112px" />
              <span className="people-linkedin people-linkedin-static" aria-label="LinkedIn" title="LinkedIn">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5.2 8.4H2.5V21h2.7V8.4ZM3.85 2.5a1.58 1.58 0 1 0 0 3.16 1.58 1.58 0 0 0 0-3.16ZM21.5 13.75c0-3.8-2.03-5.57-4.75-5.57a4.1 4.1 0 0 0-3.7 2.04V8.4h-2.7V21h2.7v-6.22c0-1.64.31-3.23 2.35-3.23 2.01 0 2.03 1.87 2.03 3.34V21h2.7l1.37-7.25Z" />
                </svg>
              </span>
            </div>
            <div className="people-card-copy">
              <h3>{name}</h3>
              <p className="people-card-position">{role}</p>
              <p className="people-card-bio">
                {bn ? "Lobbying and The Law-এর পেশাগত টিমের সদস্য।" : "A member of the professional team at Lobbying and The Law."}
              </p>
              <button
                type="button"
                className="people-card-read"
                onClick={() => setSelected(members.find((member) => member[0] === name) ?? null)}
              >
                {bn ? "সম্পূর্ণ প্রোফাইল দেখুন" : "Read full profile"} <span aria-hidden="true">→</span>
              </button>
            </div>
          </article>
        ))}
      </div>
      {selected && (
        <div
          className="people-profile-overlay"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <section className="people-profile-dialog" role="dialog" aria-modal="true" aria-labelledby="static-profile-title">
            <button
              type="button"
              className="people-profile-close"
              onClick={() => setSelected(null)}
              aria-label={bn ? "বন্ধ করুন" : "Close profile"}
            >
              ×
            </button>
            <span className="section-index">{bn ? "পেশাগত টিম" : "PROFESSIONAL TEAM"}</span>
            <h2 id="static-profile-title">{selected[0]}</h2>
            <p className="people-profile-position">{selected[1]}</p>
            <p className="people-profile-excerpt">
              {bn ? "Lobbying and The Law-এর পেশাগত টিমের সদস্য।" : "A member of the professional team at Lobbying and The Law."}
            </p>
          </section>
        </div>
      )}
    </>
  );
}
