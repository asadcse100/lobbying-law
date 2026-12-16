"use client";
import {useCallback,useEffect,useState,type FormEvent} from "react";
import type {Locale} from "@/lib/locale";
import {apiRequest,apiUrl} from "@/lib/api-client";
type Doc={id:number;category:string;title:string;original_filename:string;size_bytes:number;access_scope:string};
type Org={id:number;name:string};
type Profile={data:{user:{organizations:Org[]}}};
export default function ClientDocumentVault({locale}:{locale:Locale}){
 const bn=locale==="bn";const [docs,setDocs]=useState<Doc[]>([]),[orgs,setOrgs]=useState<Org[]>([]),[error,setError]=useState(""),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
 const load=useCallback(async()=>{const [d,m]=await Promise.all([apiRequest<{data:Doc[]}>("/api/v1/portal/documents"),apiRequest<Profile>("/api/v1/auth/me")]);setDocs(d.data);setOrgs(m.data.user.organizations??[]);},[]);
 useEffect(()=>{let active=true;void Promise.all([apiRequest<{data:Doc[]}>("/api/v1/portal/documents"),apiRequest<Profile>("/api/v1/auth/me")]).then(([d,m])=>{if(!active)return;setDocs(d.data);setOrgs(m.data.user.organizations??[]);}).catch(e=>{if(active)setError(e instanceof Error?e.message:"Complete sign-in and MFA to access your vault.");});return()=>{active=false;};},[]);
 async function upload(e:FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget,body=new FormData(form);setBusy(true);setError("");try{await apiRequest("/api/v1/portal/documents",{method:"POST",body,csrf:true});form.reset();await load();setNotice(bn?"নথি নিরাপদে আপলোড হয়েছে।":"Document uploaded securely.");}catch(x){setError(x instanceof Error?x.message:"Upload failed.");}finally{setBusy(false);}}
 return <div className="admin-management-page"><div className="dashboard-top"><div><span className="section-index">CLIENT PORTAL / PRIVATE DOCUMENTS</span><h2>{bn?"আমার নিরাপদ ডকুমেন্ট ভল্ট":"My secure document vault"}</h2><p>{bn?"KYC, পরিচয়, কোম্পানি, চুক্তি, আর্থিক ও correspondence files category অনুযায়ী রাখুন।":"Organise identity, KYC, corporate, contract, financial and correspondence files by category."}</p></div></div>
 {error&&<p className="form-error" role="alert">{error}</p>}{notice&&<p className="form-success">{notice}</p>}
 <div className="client-vault-grid"><section className="admin-management-card"><div className="admin-management-heading"><h3>{bn?"নতুন নথি আপলোড":"Upload a document"}</h3><p>20 MB maximum · PDF, DOCX, XLSX, JPG and PNG · malware scan required</p></div>
 <form className="admin-management-form client-vault-form" onSubmit={upload}>
 <label>Title<input name="title" maxLength={190}/></label>
 <label>Category<select name="category" required><option value="identity">Identity</option><option value="kyc">KYC</option><option value="corporate">Corporate</option><option value="contracts">Contracts</option><option value="financial">Financial</option><option value="court_regulatory">Court / Regulatory</option><option value="correspondence">Correspondence</option><option value="other">Other</option></select></label>
 <label>Access scope<select name="access_scope"><option value="owner">Only me</option><option value="organization">My organisation</option></select></label>
 <label>Organisation<select name="organization_id"><option value="">Personal / none</option>{orgs.map(o=><option value={o.id} key={o.id}>{o.name}</option>)}</select></label>
 <label className="wide">File<input name="document" type="file" required accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png"/></label>
 <button className="button" disabled={busy}>{busy?"Scanning & uploading…":bn?"নিরাপদে আপলোড করুন":"Upload securely"} ↗</button>
 </form></section>
 <section className="admin-management-card"><div className="admin-management-heading"><h3>{bn?"আমার নথি":"My documents"} · {docs.length}</h3></div>
 {docs.map(d=><article className="partner-document" key={d.id}><div><strong>{d.title}</strong><small>{d.category.replaceAll("_"," ")} · {d.original_filename} · {(d.size_bytes/1048576).toFixed(2)} MB · {d.access_scope}</small></div><a className="text-link" href={apiUrl("/api/v1/portal/documents/"+d.id+"/download")}>Download ↗</a></article>)}
 {!docs.length&&<p className="admin-management-note">No documents uploaded yet.</p>}
 </section></div>
 <p className="admin-management-note">{bn?"ফাইল public web folder-এ থাকে না। Download-এর সময় ownership/organisation membership এবং malware scan status যাচাই হয়।":"Files stay outside the public web root. Each download checks ownership or active organisation membership and malware scan status."}</p>
 </div>;
}
