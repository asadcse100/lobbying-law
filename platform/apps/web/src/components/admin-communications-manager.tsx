"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";
import RichTextEditor from "@/components/rich-text-editor";

type Category = { code:string; label:string; email_count:number; sms_count:number };
type ChannelStatus = { email_ready:boolean; email_mailer:string; sms_ready:boolean; sms_sender_id:string|null };
type CategoriesResponse = {
  data:Category[];
  channels:ChannelStatus;
  limits:{max_recipients_per_campaign:number};
};
type Campaign = {
  id:number; reference:string; recipient_category:string; channels:string[]; subject:string|null;
  status:string; total_recipients:number; sent_count:number; failed_count:number;
  delivered_count:number; delivery_failed_count:number; created_by:string|null; sent_at:string|null; created_at:string;
};
type CampaignResponse = { data:{data:Campaign[]} };

export default function AdminCommunicationsManager({locale}:{locale:Locale}) {
  const bn=locale==="bn";
  const [categories,setCategories]=useState<Category[]>([]);
  const [channelStatus,setChannelStatus]=useState<ChannelStatus|null>(null);
  const [campaigns,setCampaigns]=useState<Campaign[]>([]);
  const [category,setCategory]=useState("enquiries");
  const [channels,setChannels]=useState<string[]>(["email"]);
  const [subject,setSubject]=useState("");
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  const [loading,setLoading]=useState(true);
  const [lastResult,setLastResult]=useState<{reference:string;status:string;total_recipients:number;sent_count:number;failed_count:number}|null>(null);
  const [recipientLimit,setRecipientLimit]=useState(250);

  const load=useCallback(async()=>{
    const [categoryResult,campaignResult]=await Promise.all([
      apiRequest<CategoriesResponse>("/api/v1/admin/communications/categories"),
      apiRequest<CampaignResponse>("/api/v1/admin/communications"),
    ]);
    setCategories(categoryResult.data);
    setChannelStatus(categoryResult.channels);
    setCampaigns(campaignResult.data.data);
    setRecipientLimit(categoryResult.limits.max_recipients_per_campaign);
    setCategory(current=>categoryResult.data.some(item=>item.code===current)?current:(categoryResult.data[0]?.code??""));
    const available = [categoryResult.channels.email_ready ? "email" : "", categoryResult.channels.sms_ready ? "sms" : ""].filter(Boolean);
    setChannels(current => {
      const retained = current.filter(channel => available.includes(channel));
      return retained.length ? retained : available;
    });
  },[]);

  useEffect(()=>{
    let active=true;
    Promise.all([
      apiRequest<CategoriesResponse>("/api/v1/admin/communications/categories"),
      apiRequest<CampaignResponse>("/api/v1/admin/communications"),
    ]).then(([categoryResult,campaignResult])=>{
      if(!active)return;
      setCategories(categoryResult.data);setChannelStatus(categoryResult.channels);setCampaigns(campaignResult.data.data);
      setCategory(categoryResult.data[0]?.code??"");
      setRecipientLimit(categoryResult.limits.max_recipients_per_campaign);
      const available = [categoryResult.channels.email_ready ? "email" : "", categoryResult.channels.sms_ready ? "sms" : ""].filter(Boolean);
      setChannels(available);
    }).catch(caught=>{if(active)setError(caught instanceof Error?caught.message:"Unable to load communication settings.");})
      .finally(()=>{if(active)setLoading(false)});
    return()=>{active=false};
  },[]);

  const selected=categories.find(item=>item.code===category);
  const selectedCounts=useMemo(()=>({
    email:selected?.email_count??0,
    sms:selected?.sms_count??0,
  }),[selected]);

  function toggleChannel(value:string,checked:boolean){
    setChannels(current=>checked?[...current,value]:current.filter(item=>item!==value));
  }

  async function send(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    setError("");setNotice("");setLastResult(null);
    const count=channels.reduce((sum,channel)=>sum+(channel==="email"?selectedCounts.email:selectedCounts.sms),0);
    if(count<1){setError(bn?"নির্বাচিত channel-এ কোনো eligible recipient নেই।":"There are no eligible recipients for the selected channel(s).");return;}
    const confirmed=window.confirm(bn
      ? "নির্বাচিত category-এর "+count+"টি channel delivery-তে এই message পাঠাবেন?"
      : "Send this message to "+count+" channel deliveries in the selected category?");
    if(!confirmed)return;
    setBusy(true);
    try{
      const response=await apiRequest<{data:{reference:string;status:string;total_recipients:number;sent_count:number;failed_count:number};message:string}>("/api/v1/admin/communications/send",{
        method:"POST",csrf:true,
        body:{recipient_category:category,channels,subject:channels.includes("email")?subject:null,message,confirm_send:true}
      });
      setLastResult(response.data);
      setNotice(response.message);
      setSubject("");setMessage("");
      await load();
    }catch(caught){setError(caught instanceof Error?caught.message:"Could not send the campaign.");}
    finally{setBusy(false)}
  }

  if(loading)return <div className="auth-card"><p>{bn?"Communication settings লোড হচ্ছে…":"Loading communication settings…"}</p></div>;

  return <div className="admin-management-page">
    <div className="dashboard-top"><div><span className="section-index">ADMINISTRATION / COMMUNICATIONS</span><h2>{bn?"Email ও SMS যোগাযোগ":"Email & SMS Communications"}</h2><p>{bn?"Recipient category বেছে approved email অথবা SMS পাঠান এবং delivery history দেখুন।":"Send approved email or SMS messages by recipient category and review delivery history."}</p></div></div>
    {error&&<p className="form-error" role="alert">{error}</p>}
    {notice&&<p className="form-success" role="status">{notice}</p>}
    {lastResult&&<section className="communication-result">
      <div><span>{bn?"Campaign reference":"Campaign reference"}</span><strong>{lastResult.reference}</strong></div>
      <div><span>{bn?"Status":"Status"}</span><strong className={"communication-status status-"+lastResult.status}>{lastResult.status}</strong></div>
      <div><span>{bn?"Sent":"Sent"}</span><strong>{lastResult.sent_count}</strong></div>
      <div><span>{bn?"Failed":"Failed"}</span><strong>{lastResult.failed_count}</strong></div>
    </section>}

    <section className="admin-management-card">
      <div className="admin-management-heading"><h3>{bn?"নতুন communication campaign":"Create a communication campaign"}</h3><p>{bn?"শুধু নির্বাচিত category ও channel-এর eligible recipient-দের পাঠানো হবে।":"Only eligible recipients in the selected category and channel will receive the message."}</p></div>
      <div className="communication-channel-status">
        <div><span className={channelStatus?.email_ready?"admin-state-good":"admin-state-warn"}>{channelStatus?.email_ready?(bn?"Email configured":"Email configured"):(bn?"Email configuration নেই":"Email not configured")}</span><small>{bn?"Mailer":"Mailer"}: {channelStatus?.email_mailer??"—"}</small></div>
        <div><span className={channelStatus?.sms_ready?"admin-state-good":"admin-state-warn"}>{channelStatus?.sms_ready?(bn?"SMS gateway configured":"SMS gateway configured"):(bn?"SMS gateway configuration নেই":"SMS gateway not configured")}</span><small>{bn?"Sender ID":"Sender ID"}: {channelStatus?.sms_sender_id??"—"}</small></div>
      </div>
      <form className="admin-management-form admin-form-grid" onSubmit={send}>
        <label>{bn?"Recipient category":"Recipient category"}
          <select value={category} onChange={e=>setCategory(e.target.value)}>
            {categories.map(item=><option value={item.code} key={item.code}>{item.label}</option>)}
          </select>
        </label>
        <div className="communication-channel-picker">
          <span>{bn?"Delivery channel":"Delivery channel"}</span>
          <label className="communication-channel-option"><input type="checkbox" checked={channels.includes("email")} disabled={!channelStatus?.email_ready} onChange={e=>toggleChannel("email",e.target.checked)}/> Email</label>
          <label className="communication-channel-option"><input type="checkbox" checked={channels.includes("sms")} disabled={!channelStatus?.sms_ready} onChange={e=>toggleChannel("sms",e.target.checked)}/> SMS</label>
        </div>
        <div className="communication-recipient-counts">
          <span>{bn?"Eligible recipient":"Eligible recipients"}</span>
          <div><strong>{selectedCounts.email}</strong><small>Email</small></div>
          <div><strong>{selectedCounts.sms}</strong><small>SMS</small></div>
        </div>
        {channels.includes("email")&&<label className="admin-form-wide">{bn?"Email subject":"Email subject"}<input required maxLength={220} value={subject} onChange={e=>setSubject(e.target.value)} placeholder="Subject line"/></label>}
        <label className="admin-form-wide">{bn?"Message content":"Message content"}
          <RichTextEditor value={message} onChange={setMessage} placeholder="Write your message…" />
        </label>
        <p className="communication-consent-note admin-form-wide">{bn
          ?"Enquiries, mediation ও professional applicants-এর category-তে কেবল recorded privacy/contact consent থাকা record অন্তর্ভুক্ত। Send করার আগে recipient count যাচাই করুন।"
          :"Public enquiry, mediation and professional-applicant categories include only records with a separate Email/SMS Updates opt-in. Privacy-policy consent or application-contact consent alone is not campaign permission. Review recipient counts before sending."}</p>
        <div className="admin-management-actions admin-form-wide">
          <button className="button" type="submit" disabled={busy||!channels.length||!category||!message.trim()||(!channelStatus?.email_ready&&!channelStatus?.sms_ready)}>{busy?(bn?"পাঠানো হচ্ছে…":"Sending…"):(bn?"নির্বাচিত category-তে পাঠান":"Send to selected category")} ↗</button>
          <span className="communication-limit-note">{bn?"প্রতি campaign সর্বোচ্চ":"Maximum per campaign"} {recipientLimit} {bn?"টি channel delivery":"channel deliveries"}</span>
        </div>
      </form>
    </section>

    <section className="admin-management-card">
      <div className="admin-management-heading"><h3>{bn?"Campaign history":"Campaign history"}</h3><p>{bn?"প্রতিটি campaign-এর delivery success ও failure count।":"Delivery success and failure counts for each campaign."}</p></div>
      <div className="admin-management-table-wrap"><table className="admin-management-table"><thead><tr><th>Reference</th><th>Category</th><th>Channels</th><th>Status</th><th>Recipients</th><th>Sent / Failed</th><th>Created</th></tr></thead><tbody>
        {campaigns.map(item=><tr key={item.id}>
          <td><strong>{item.reference}</strong><small>{item.subject??"—"}</small></td>
          <td>{categories.find(c=>c.code===item.recipient_category)?.label??item.recipient_category}</td>
          <td>{item.channels.join(" + ").toUpperCase()}</td>
          <td><span className={"communication-status status-"+item.status}>{item.status}</span></td>
          <td>{item.total_recipients}</td>
          <td><strong>{item.sent_count}</strong> / {item.failed_count}</td>
          <td>{new Date(item.created_at).toLocaleDateString(bn?"bn-BD":"en-GB")}</td>
        </tr>)}
        {!campaigns.length&&<tr><td colSpan={7}>{bn?"এখনও কোনো campaign নেই।":"No campaigns have been sent yet."}</td></tr>}
      </tbody></table></div>
      <p className="admin-management-note">{bn?"Delivery history-তে recipient-এর সম্পূর্ণ email/phone রাখা হয় না; কেবল masked address, channel ও delivery status সংরক্ষিত হয়।":"Delivery history stores masked recipient identifiers, channel and delivery status; full email addresses and phone numbers are not retained."}</p>
    </section>
  </div>;
}
