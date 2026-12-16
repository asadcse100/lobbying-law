"use client";
import {useCallback,useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import type {Locale} from "@/lib/locale";
import {apiRequest,apiUrl} from "@/lib/api-client";
type Assignment={id:number;case_id:number;reference:string;title:string;case_status:string;organization:string;status:string;access_level:string};
type Detail={id:number;reference:string;title:string;status:string;documents:Array<{id:number;original_filename:string;document_type:string;size_bytes:number}>};
export default function PartnerWorkspace({locale}:{locale:Locale}){
 const router=useRouter();const bn=locale==="bn";const [items,setItems]=useState<Assignment[]>([]),[detail,setDetail]=useState<Detail|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const load=useCallback(async()=>{const r=await apiRequest<{data:Assignment[]}>("/api/v1/partner/assignments");setItems(r.data);},[]);
 useEffect(()=>{let active=true;void apiRequest<{data:Assignment[]}>("/api/v1/partner/assignments").then(r=>{if(active)setItems(r.data);}).catch(()=>{if(active)setError("Sign in with a Partner account to view assignments.");});return()=>{active=false;};},[]);
 async function accept(a:Assignment){setBusy(true);setError("");try{await apiRequest("/api/v1/partner/assignments/"+a.id+"/accept",{method:"POST",csrf:true,body:{}});await load();}catch(e){setError(e instanceof Error?e.message:"Unable to accept assignment.");}finally{setBusy(false);}}
 async function open(a:Assignment){setBusy(true);setError("");try{const r=await apiRequest<{data:Detail}>("/api/v1/partner/cases/"+a.case_id);setDetail(r.data);}catch(e){setError(e instanceof Error?e.message:"Unable to open case.");}finally{setBusy(false);}}
 async function signOut(){try{await apiRequest("/api/v1/auth/logout",{method:"POST",csrf:true});}finally{router.replace("/"+locale+"/partner/login");}}
 return <div className="partner-workspace"><header className="partner-workspace-header"><div><span className="section-index">LOBBYING &amp; THE LAW / PARTNER ACCESS</span><h1>{bn?"পার্টনার ওয়ার্কস্পেস":"Partner workspace"}</h1><p>{bn?"শুধু আপনাকে নির্দিষ্টভাবে assign করা এবং আপনি গ্রহণ করেছেন এমন কেস এখানে দেখানো হয়।":"Only cases specifically assigned to you and accepted by your account appear here."}</p></div><button className="button button-outline" type="button" onClick={()=>void signOut()}>{bn?"সাইন আউট":"Sign out"}</button></header>
 {error&&<p className="form-error" role="alert">{error}</p>}
 <div className="partner-workspace-grid"><section className="admin-management-card"><div className="admin-management-heading"><h3>{bn?"আপনার assignment":"Your assignments"}</h3></div>
 {items.map(a=><article className="partner-assignment-card" key={a.id}><div><strong>{a.reference}</strong><h4>{a.title}</h4><p>{a.organization} · {a.case_status.replaceAll("_"," ")}</p><small>{a.access_level.replaceAll("_"," ")}</small></div>{a.status==="pending"?<button className="button" disabled={busy} onClick={()=>void accept(a)}>{bn?"গ্রহণ করুন":"Accept"}</button>:<button className="button button-outline" disabled={busy} onClick={()=>void open(a)}>{bn?"খুলুন":"Open"}</button>}</article>)}
 {!items.length&&<p className="admin-management-note">{bn?"এখনো কোনো assignment দেওয়া হয়নি।":"No active assignments are currently available."}</p>}
 </section>
 <section className="admin-management-card"><div className="admin-management-heading"><h3>{bn?"শেয়ার করা কেস নথি":"Shared case documents"}</h3></div>
 {detail?<div className="partner-case-detail"><span className="section-index">{detail.reference}</span><h3>{detail.title}</h3><p>Status: {detail.status}</p>
 {detail.documents.map(d=><article className="partner-document" key={d.id}><div><strong>{d.original_filename}</strong><small>{d.document_type} · {(d.size_bytes/1048576).toFixed(2)} MB</small></div><a className="text-link" href={apiUrl("/api/v1/partner/cases/"+detail.id+"/documents/"+d.id+"/download")}>Download ↗</a></article>)}
 {!detail.documents.length&&<p className="admin-management-note">{bn?"এখনো কোনো নথি share করা হয়নি।":"No files have been explicitly shared with this partner."}</p>}
 </div>:<p className="admin-management-note">{bn?"একটি accepted assignment খুললে শুধু আপনার জন্য share করা নথি দেখা যাবে।":"Open an accepted assignment to view only the documents shared with your organisation."}</p>}
 </section></div></div>;
}
