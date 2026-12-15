"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Summary = {
  counts: Record<string, number>;
  recent_adr_requests: Array<{
    reference: string;
    applicant_type: string;
    organisation: string | null;
    dispute_category: string;
    status: string;
    created_at: string;
  }>;
};

export default function AdminDashboard({ locale }: { locale: Locale }) {
  const router = useRouter();
  const bn = locale === "bn";
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest<{ data: Summary }>("/api/v1/admin/dashboard")
      .then((result) => { if (active) setData(result.data); })
      .catch((caught) => {
        if (!active) return;
        setError(caught instanceof Error ? caught.message : "Unable to load dashboard.");
      });
    return () => { active = false; };
  }, []);

  async function logout() {
    try {
      await apiRequest("/api/v1/auth/logout", { method: "POST", csrf: true });
    } finally {
      router.push("/" + locale + "/admin/login");
    }
  }

  if (error) return <div className="auth-card"><p className="form-error">{error}</p><button className="button" onClick={() => router.push("/" + locale + "/admin/login")}>{bn ? "লগইন পেজ" : "Back to login"}</button></div>;
  if (!data) return <div className="auth-card"><p>{bn ? "ড্যাশবোর্ড লোড হচ্ছে…" : "Loading dashboard…"}</p></div>;

  const labels: Record<string, string> = bn
    ? { new_enquiries:"নতুন enquiry", new_fee_quotes:"ফি কোটেশন", new_adr_requests:"নতুন ADR অনুরোধ", adr_in_screening:"যাচাই চলছে", awaiting_mutual_consent:"সম্মতির অপেক্ষায়" }
    : { new_enquiries:"New enquiries", new_fee_quotes:"Fee quote requests", new_adr_requests:"New ADR requests", adr_in_screening:"In screening", awaiting_mutual_consent:"Awaiting consent" };

  return <div className="admin-dashboard">
    <div className="dashboard-top"><div><span className="section-index">LLCA / ADMINISTRATION</span><h2>{bn ? "Intake dashboard" : "Intake dashboard"}</h2><p>{bn ? "প্রাথমিক অনুরোধ ও enquiry-এর সারসংক্ষেপ।" : "Overview of public intake and enquiries."}</p><div className="admin-dashboard-links"><Link className="text-link" href={"/" + locale + "/admin/intake"}>{bn ? "ADR intake queue খুলুন" : "Open ADR intake queue"} ↗</Link><Link className="text-link" href={"/" + locale + "/admin/cases"}>{bn ? "Formal case management খুলুন" : "Open formal case management"} ↗</Link></div></div><button className="button button-outline" onClick={logout}>{bn ? "লগআউট" : "Sign out"}</button></div>
    <div className="dashboard-stats">{Object.entries(data.counts).map(([key,value])=><article className="stat-card" key={key}><span>{labels[key] ?? key}</span><strong>{value}</strong></article>)}</div>
    <section className="dashboard-table"><div className="dashboard-table-heading"><h3>{bn ? "সাম্প্রতিক ADR অনুরোধ" : "Recent ADR requests"}</h3><span>{bn ? "ব্যক্তিগত তথ্য সীমিতভাবে দেখানো হয়েছে" : "Limited personal data shown"}</span></div>
      <div className="table-scroll"><table><thead><tr><th>Reference</th><th>{bn ? "আবেদনকারী" : "Applicant"}</th><th>{bn ? "প্রতিষ্ঠান" : "Organisation"}</th><th>{bn ? "অবস্থা" : "Status"}</th><th>{bn ? "তারিখ" : "Received"}</th></tr></thead><tbody>{data.recent_adr_requests.map((item)=><tr key={item.reference}><td><strong>{item.reference}</strong></td><td>{item.applicant_type}</td><td>{item.organisation ?? "—"}</td><td><span className="status-pill">{item.status}</span></td><td>{new Date(item.created_at).toLocaleDateString(locale === "bn" ? "bn-BD" : "en-GB")}</td></tr>)}{data.recent_adr_requests.length===0 && <tr><td colSpan={5}>{bn ? "এখনও কোনো অনুরোধ নেই" : "No ADR requests yet."}</td></tr>}</tbody></table></div>
    </section>
  </div>;
}
