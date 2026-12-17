"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Account = { id:number; name:string; email:string; phone:string|null; email_updates_consent:boolean; sms_updates_consent:boolean; role:string };

export default function AdminProfileSettings({ locale }: { locale: Locale }) {
  const bn = locale === "bn";
  const [account,setAccount] = useState<Account|null>(null);
  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [phone,setPhone] = useState("");
  const [emailUpdates,setEmailUpdates] = useState(false);
  const [smsUpdates,setSmsUpdates] = useState(false);
  const [currentPassword,setCurrentPassword] = useState("");
  const [newPassword,setNewPassword] = useState("");
  const [confirmPassword,setConfirmPassword] = useState("");
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const [busy,setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest<{data:{user:Account}}>("/api/v1/auth/me")
      .then(({data}) => { if(active){setAccount(data.user);setName(data.user.name);setEmail(data.user.email);setPhone(data.user.phone??"");setEmailUpdates(data.user.email_updates_consent);setSmsUpdates(data.user.sms_updates_consent);} })
      .catch((caught) => { if(active)setError(caught instanceof Error?caught.message:"Unable to load account."); });
    return () => { active = false; };
  }, []);

  async function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);setError("");setNotice("");
    try {
      const response=await apiRequest<{data:{user:Account}}>("/api/v1/auth/profile",{
        method:"PATCH",csrf:true,
        body:{name,email,phone,email_updates_consent:emailUpdates,sms_updates_consent:smsUpdates,current_password:currentPassword,new_password:newPassword||undefined,new_password_confirmation:newPassword?confirmPassword:undefined}
      });
      setAccount((current)=>current?{...current,...response.data.user}:current);
      setName(response.data.user.name);setEmail(response.data.user.email);setPhone(response.data.user.phone??"");setEmailUpdates(response.data.user.email_updates_consent);setSmsUpdates(response.data.user.sms_updates_consent);
      setCurrentPassword("");setNewPassword("");setConfirmPassword("");
      setNotice(bn?"প্রোফাইল আপডেট হয়েছে।":"Your account profile has been updated.");
    } catch(caught) {
      setError(caught instanceof Error?caught.message:"Could not update your profile.");
    } finally { setBusy(false); }
  }

  return <div className="admin-management-page">
    <div className="dashboard-top"><div><span className="section-index">MY ACCOUNT / PROFILE</span><h2>{bn?"প্রোফাইল ও সেটিংস":"Profile & Settings"}</h2><p>{bn?"নিজের নাম, ইমেইল ও password নিরাপদভাবে update করুন।":"Update your own account details and password securely."}</p></div></div>
    {error&&<p className="form-error" role="alert">{error}</p>}
    {notice&&<p className="form-success" role="status">{notice}</p>}
    <section className="admin-management-card">
      <div className="admin-management-heading"><h3>{bn?"ব্যক্তিগত তথ্য":"Account details"}</h3><p>{account?account.role.replaceAll("_"," "):"Loading account…"} · {bn?"শুধু নিজের অ্যাকাউন্ট":"Your own account only"}</p></div>
      <form className="admin-management-form admin-form-grid" onSubmit={save}>
        <label>{bn?"পূর্ণ নাম":"Full name"}<input required minLength={2} maxLength={160} value={name} onChange={e=>setName(e.target.value)} /></label>
        <label>{bn?"ইমেইল ঠিকানা":"Email address"}<input required type="email" maxLength={190} value={email} onChange={e=>setEmail(e.target.value)} /></label>
        <label>{bn?"ফোন নম্বর":"Phone number"}<input value={phone} maxLength={40} autoComplete="tel" onChange={e=>{const value=e.target.value;setPhone(value);if(!value.trim())setSmsUpdates(false);}} placeholder="+8801XXXXXXXXX" /></label>
        <label>{bn?"বর্তমান পাসওয়ার্ড":"Current password"}<input required type="password" autoComplete="current-password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} /></label>
        <label>{bn?"নতুন পাসওয়ার্ড (ঐচ্ছিক)":"New password (optional)"}<input type="password" minLength={14} autoComplete="new-password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} placeholder={bn?"কমপক্ষে ১৪ অক্ষর":"At least 14 characters"} /></label>
        <label>{bn?"নতুন পাসওয়ার্ড নিশ্চিত করুন":"Confirm new password"}<input type="password" minLength={14} autoComplete="new-password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} /></label>
        <div className="admin-profile-preferences admin-form-wide">
          <strong>{bn?"Notification preferences":"Notification preferences"}</strong>
          <label><input type="checkbox" checked={emailUpdates} onChange={e=>setEmailUpdates(e.target.checked)}/><span>{bn?"Email updates পেতে সম্মতি দিচ্ছি":"I agree to receive service-related email updates"}</span></label>
          <label><input type="checkbox" checked={smsUpdates} disabled={!phone.trim()&&!smsUpdates} onChange={e=>setSmsUpdates(e.target.checked)}/><span>{bn?"SMS updates পেতে সম্মতি দিচ্ছি":"I agree to receive service-related SMS updates"}</span></label>
          {!phone.trim()&&<small>{bn?"SMS update চালু করতে আগে phone number দিন।":"Add a phone number to enable SMS updates."}</small>}
          <small>{bn?"এগুলো optional এবং account profile থেকে যেকোনো সময় পরিবর্তন করা যায়।":"These preferences are optional and can be changed at any time."}</small>
        </div>
        <div className="admin-management-actions admin-form-wide"><button className="button" type="submit" disabled={busy||!account}>{busy?(bn?"সংরক্ষণ হচ্ছে…":"Saving…"):(bn?"পরিবর্তন সংরক্ষণ করুন":"Save changes")}</button></div>
      </form>
      <p className="admin-management-note">{bn?"প্রতিটি পরিবর্তনের জন্য বর্তমান পাসওয়ার্ড যাচাই করা হয়। নতুন ইমেইল দিলে email verification পুনরায় প্রয়োজন হবে।":"Your current password is required for every change. A changed email address must be verified again."}</p>
    </section>
  </div>;
}
