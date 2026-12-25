"use client";
import { useEffect, useState, type FormEvent } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";
type Slot = "application_form" | "mediation_guidelines";
type DocumentConfig = {
  slot: Slot; title: string; title_bn: string; description: string | null; description_bn: string | null;
  is_active: boolean; file_name: string | null; size_bytes: number | null; word_file_name: string | null; word_size_bytes: number | null; uploaded_at: string | null;
};
const DEFAULT_DOCUMENTS: DocumentConfig[] = [
  { slot:"application_form", title:"Mediation Application Form for One Party", title_bn:"এক পক্ষের জন্য মধ্যস্থতার আবেদন ফরম", description:"For an application submitted by one requesting party.", description_bn:"একজন আবেদনকারীর পক্ষ থেকে জমা দেওয়া আবেদনের জন্য।", is_active:false, file_name:null, size_bytes:null, word_file_name:null, word_size_bytes:null, uploaded_at:null },
  { slot:"mediation_guidelines", title:"Mediation Application Form for Multi Party", title_bn:"একাধিক পক্ষের জন্য মধ্যস্থতার আবেদন ফরম", description:"For an application submitted jointly by two or more requesting parties.", description_bn:"দুই বা ততোধিক আবেদনকারী যৌথভাবে আবেদন করলে এই ফরম ব্যবহার করুন।", is_active:false, file_name:null, size_bytes:null, word_file_name:null, word_size_bytes:null, uploaded_at:null },
];
function formatSize(bytes:number|null):string { if(!bytes)return ""; return bytes>=1024*1024?(bytes/(1024*1024)).toFixed(1)+" MB":Math.max(1,Math.round(bytes/1024))+" KB"; }
export default function AdminMediationApplicationDocuments({locale}:{locale:Locale}) {
 const bn=locale==="bn";
 const [documents,setDocuments]=useState(DEFAULT_DOCUMENTS);
 const [pdfFiles,setPdfFiles]=useState<Partial<Record<Slot,File>>>({});
 const [wordFiles,setWordFiles]=useState<Partial<Record<Slot,File>>>({});
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState<Slot|"">(""),[error,setError]=useState(""),[notice,setNotice]=useState("");
 useEffect(()=>{let active=true;apiRequest<{data:DocumentConfig[]}>("/api/v1/admin/settings/mediation-documents").then(r=>{if(active)setDocuments(r.data)}).catch(e=>{if(active)setError(e instanceof Error?e.message:"Unable to load documents.")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
 function update(slot:Slot,changes:Partial<DocumentConfig>){setDocuments(current=>current.map(d=>d.slot===slot?{...d,...changes}:d))}
 async function save(event:FormEvent<HTMLFormElement>,document:DocumentConfig){
  event.preventDefault();setBusy(document.slot);setError("");setNotice("");
  const body=new FormData();body.set("title",document.title);body.set("title_bn",document.title_bn);body.set("description",document.description??"");body.set("description_bn",document.description_bn??"");body.set("is_active",document.is_active?"1":"0");
  if(pdfFiles[document.slot])body.set("file",pdfFiles[document.slot] as File);
  if(wordFiles[document.slot])body.set("word_file",wordFiles[document.slot] as File);
  try{const result=await apiRequest<{data:DocumentConfig}>("/api/v1/admin/settings/mediation-documents/"+document.slot,{method:"POST",csrf:true,body});update(document.slot,result.data);setPdfFiles(c=>{const n={...c};delete n[document.slot];return n});setWordFiles(c=>{const n={...c};delete n[document.slot];return n});setNotice(bn?"PDF ও Word ডকুমেন্ট সংরক্ষণ হয়েছে।":"PDF and Word document settings saved.");}
  catch(e){setError(e instanceof Error?e.message:"Unable to save document.")}finally{setBusy("")}
 }
 async function remove(document:DocumentConfig){
  if(!window.confirm(bn?"এই আবেদন ফরমের PDF ও Word ফাইল স্থায়ীভাবে মুছে ফেলবেন?":"Permanently remove both the PDF and Word files for this application form?"))return;
  setBusy(document.slot);setError("");setNotice("");
  try{await apiRequest("/api/v1/admin/settings/mediation-documents/"+document.slot,{method:"DELETE",csrf:true});update(document.slot,{...DEFAULT_DOCUMENTS.find(d=>d.slot===document.slot)!});setPdfFiles(c=>{const n={...c};delete n[document.slot];return n});setWordFiles(c=>{const n={...c};delete n[document.slot];return n});setNotice(bn?"PDF ও Word ডকুমেন্ট সরানো হয়েছে।":"PDF and Word documents removed.");}
  catch(e){setError(e instanceof Error?e.message:"Unable to remove document.")}finally{setBusy("")}
 }
 return <section id="settings-mediation-documents" className="admin-management-card admin-mediation-documents">
  <div className="admin-management-heading"><div><h3>{bn?"মধ্যস্থতার আবেদন ডকুমেন্ট":"Mediation application documents"}</h3><p>{bn?"Manual Apply পেজে One Party ও Multi Party ফরমের PDF এবং Word (.doc/.docx) সংস্করণ পরিচালনা করুন।":"Manage the PDF and Word (.doc/.docx) versions of the One Party and Multi Party forms shown on the Manual Apply page."}</p></div></div>
  {error&&<p className="form-error" role="alert">{error}</p>}{notice&&<p className="form-success" role="status">{notice}</p>}
  {loading?<p className="admin-management-note">{bn?"ডকুমেন্ট লোড হচ্ছে…":"Loading document settings…"}</p>:<div className="admin-mediation-documents-grid">
   {documents.map(document=><form className="admin-mediation-document-card" key={document.slot} onSubmit={e=>void save(e,document)}>
    <h4>{document.slot==="application_form"?(bn?"১. এক পক্ষের আবেদন ফরম":"1. One-party application form"):(bn?"২. একাধিক পক্ষের আবেদন ফরম":"2. Multi-party application form")}</h4>
    <p>{document.slot==="application_form"?(bn?"একজন আবেদনকারী নিজের পক্ষ থেকে আবেদন জমা দিলে এই ফরম ব্যবহার করুন।":"Use this form when one requesting party is submitting the application."):(bn?"দুই বা ততোধিক আবেদনকারী যৌথভাবে আবেদন জমা দিলে এই ফরম ব্যবহার করুন।":"Use this form when two or more requesting parties are submitting the application jointly.")}</p>
    {document.file_name&&<div className="admin-mediation-file-current"><strong>{bn?"বর্তমান PDF:":"Current PDF:"}</strong> {document.file_name}{document.size_bytes?" · "+formatSize(document.size_bytes):""}</div>}
    {document.word_file_name&&<div className="admin-mediation-file-current admin-mediation-word-current"><strong>{bn?"বর্তমান Word ফাইল:":"Current Word file:"}</strong> {document.word_file_name}{document.word_size_bytes?" · "+formatSize(document.word_size_bytes):""}</div>}
    <div className="admin-mediation-document-fields">
     <label>{bn?"শিরোনাম (English)":"Display title (English)"}<input required maxLength={190} value={document.title} onChange={e=>update(document.slot,{title:e.target.value})}/></label>
     <label>{bn?"শিরোনাম (বাংলা)":"Display title (Bangla)"}<input required maxLength={190} value={document.title_bn} onChange={e=>update(document.slot,{title_bn:e.target.value})}/></label>
     <label>{bn?"বর্ণনা (English, optional)":"Description (English, optional)"}<textarea rows={2} maxLength={2000} value={document.description??""} onChange={e=>update(document.slot,{description:e.target.value})}/></label>
     <label>{bn?"বর্ণনা (বাংলা, optional)":"Description (Bangla, optional)"}<textarea rows={2} maxLength={2000} value={document.description_bn??""} onChange={e=>update(document.slot,{description_bn:e.target.value})}/></label>
     <label>{bn?"PDF ফাইল (সর্বোচ্চ ২০ MB)":"PDF file (maximum 20 MB)"}<input type="file" accept=".pdf,application/pdf" onChange={e=>setPdfFiles(c=>({...c,[document.slot]:e.target.files?.[0]}))}/></label>
     <small className="admin-mediation-document-help">{pdfFiles[document.slot]?.name??(bn?"নতুন PDF না দিলে বর্তমান PDF অপরিবর্তিত থাকবে।":"Leave empty to keep the currently uploaded PDF.")}</small>
     <label>{bn?"Word ফাইল (.doc / .docx, সর্বোচ্চ ২০ MB)":"Word file (.doc / .docx, maximum 20 MB)"}<input type="file" accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={e=>setWordFiles(c=>({...c,[document.slot]:e.target.files?.[0]}))}/></label>
     <small className="admin-mediation-document-help">{wordFiles[document.slot]?.name??(bn?"নতুন Word ফাইল না দিলে বর্তমান Word ফাইল অপরিবর্তিত থাকবে।":"Leave empty to keep the currently uploaded Word file.")}</small>
     <label className="admin-mediation-document-toggle"><input type="checkbox" checked={document.is_active} onChange={e=>update(document.slot,{is_active:e.target.checked})}/>{bn?"Apply page-এ দেখান ও ডাউনলোড চালু রাখুন":"Show on Apply page and allow downloads"}</label>
     <div className="admin-mediation-document-actions">
      <button className="button" type="submit" disabled={busy!==""||(!document.file_name&&!pdfFiles[document.slot])}>{busy===document.slot?(bn?"সংরক্ষণ হচ্ছে…":"Saving…"):(bn?"সংরক্ষণ করুন":"Save document")}</button>
      {(document.file_name||document.word_file_name)&&<button className="button button-outline" type="button" disabled={busy!==""} onClick={()=>void remove(document)}>{bn?"দুই ফাইলই মুছুন":"Remove both files"}</button>}
     </div>
    </div>
   </form>)}
  </div>}
  <p className="admin-management-note">{bn?"প্রতিটি ফরমের জন্য PDF ও Word (.doc/.docx) আলাদাভাবে আপলোড করা যাবে (প্রতিটি সর্বোচ্চ ২০ MB)। Word ফাইল ঐচ্ছিক; নতুন ফরম তৈরি করতে প্রথমে PDF আপলোড করতে হবে। ফাইল private storage-এ থাকে এবং প্রকাশিত ডকুমেন্টই শুধু ডাউনলোড করা যায়।":"Upload a PDF and an optional Word (.doc/.docx) version for each form (maximum 20 MB each). A PDF is required when creating a new form entry. Files remain in private storage; only published documents can be downloaded."}</p>
 </section>;
}
