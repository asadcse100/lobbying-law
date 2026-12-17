"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

export default function AdminSecuritySettings({ locale }: { locale: Locale }) {
  const bn=locale==="bn";
  const [enabled,setEnabled]=useState<boolean|null>(null);
  const [password,setPassword]=useState("");
  const [codes,setCodes]=useState<string[]>([]);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);

  useEffect(()=>{
    let active=true;
    apiRequest<{data:{user:{mfa_enabled:boolean}}}>("/api/v1/auth/me")
      .then(r=>{if(active)setEnabled(r.data.user.mfa_enabled)})
      .catch(e=>{if(active)setError(e instanceof Error?e.message:"Unable to read security status.")});
    return()=>{active=false};
  },[]);

  async function regenerate(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError("");setNotice("");setCodes([]);
    try{
      await apiRequest("/api/v1/auth/user/confirm-password",{method:"POST",csrf:true,body:{password}});
      const result=await apiRequest<string[]|{recoveryCodes?:string[]}>("/api/v1/auth/user/two-factor-recovery-codes",{method:"POST",csrf:true});
      const recovery=Array.isArray(result)?result:(result.recoveryCodes??[]);
      setCodes(recovery);setPassword("");
      setNotice(bn?"নতুন recovery codes তৈরি হয়েছে। পুরোনো codes আর ব্যবহার করা যাবে না।":"New recovery codes generated. Previously issued codes are no longer valid.");
    }catch(caught){setError(caught instanceof Error?caught.message:"Could not regenerate recovery codes.");}
    finally{setBusy(false)}
  }

  return <div className="admin-management-page">
    <div className="dashboard-top"><div><span className="section-index">MY ACCOUNT / SECURITY</span><h2>{bn?"নিরাপত্তা ও MFA":"Security & MFA"}</h2><p>{bn?"Authenticator, recovery codes এবং account protection পরিচালনা করুন।":"Manage authenticator enrolment, recovery codes and account protection."}</p></div></div>
    {error&&<p className="form-error" role="alert">{error}</p>}
    <section className="admin-management-card">
      <div className="admin-management-heading"><h3>{bn?"Two-factor authentication":"Two-factor authentication"}</h3><p>{bn?"Admin ও case data access-এর জন্য authenticator MFA বাধ্যতামূলক।":"Authenticator MFA is mandatory for administrative and case-data access."}</p></div>
      <div className="admin-security-status">
        <span className={enabled?"admin-state-good":"admin-state-warn"}>{enabled===null?(bn?"যাচাই হচ্ছে":"Checking…"):enabled?(bn?"MFA সক্রিয়":"MFA enabled"):(bn?"MFA সেটআপ প্রয়োজন":"MFA enrolment required")}</span>
        <p>{enabled?(bn?"আপনার account confirmed authenticator দ্বারা সুরক্ষিত। নিরাপদ স্থানে রাখা recovery codes প্রয়োজন হলে নতুন করে তৈরি করুন।":"Your account is protected by a confirmed authenticator. Regenerate recovery codes when you need to replace stored copies."):(bn?"Protected data access করার আগে Authenticator app দিয়ে MFA setup সম্পন্ন করুন।":"Complete authenticator setup before accessing protected data.")}</p>
        {!enabled&&enabled!==null&&<Link className="button" href={"/"+locale+"/admin/mfa"}>{bn?"MFA সেটআপ শুরু করুন":"Set up authenticator MFA"} ↗</Link>}
      </div>
    </section>
    {enabled&&<section className="admin-management-card">
      <div className="admin-management-heading"><h3>{bn?"Recovery codes":"Recovery codes"}</h3><p>{bn?"বর্তমান পাসওয়ার্ড যাচাই করে নতুন recovery codes তৈরি হবে।":"Confirm your current password to replace the existing recovery codes."}</p></div>
      <form className="admin-management-form admin-form-grid" onSubmit={regenerate}>
        <label>{bn?"বর্তমান পাসওয়ার্ড":"Current password"}<input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} /></label>
        <div className="admin-management-actions admin-form-wide"><button className="button" disabled={busy}>{busy?(bn?"তৈরি হচ্ছে…":"Generating…"):(bn?"নতুন recovery codes তৈরি করুন":"Regenerate recovery codes")}</button></div>
      </form>
      {notice&&<p className="form-success" role="status">{notice}</p>}
      {codes.length>0&&<div className="admin-security-codes">{codes.map(code=><code key={code}>{code}</code>)}</div>}
      <p className="admin-management-note">{bn?"এই account-এর বাধ্যতামূলক MFA Admin Panel থেকে বন্ধ করা যায় না। Recovery codes password confirmation-এর পর একবার দেখানো হবে।":"Mandatory MFA cannot be disabled from the Admin Panel. Recovery codes are shown only after password confirmation and should be stored securely."}</p>
    </section>}
  </div>;
}
