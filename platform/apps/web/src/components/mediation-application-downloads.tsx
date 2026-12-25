"use client";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";
type PublicDocument={id:number;slot:string;title:string;title_bn:string;description:string|null;description_bn:string|null;original_filename:string|null;size_bytes:number|null;word_original_filename:string|null;word_size_bytes:number|null};
function formatSize(bytes:number|null):string{if(!bytes)return"";return bytes>=1024*1024?(bytes/(1024*1024)).toFixed(1)+" MB":Math.max(1,Math.round(bytes/1024))+" KB"}
export default function MediationApplicationDownloads({locale}:{locale:Locale}){
 const bn=locale==="bn";const [documents,setDocuments]=useState<PublicDocument[]>([]);const [loading,setLoading]=useState(true);
 const requiredForms=[{slot:"application_form",en:"One Party Form",bn:"এক পক্ষের আবেদন ফরম"},{slot:"mediation_guidelines",en:"Multi Party Form",bn:"একাধিক পক্ষের আবেদন ফরম"}];
 const missingForms=requiredForms.filter(form=>!documents.some(document=>document.slot===form.slot));
 useEffect(()=>{let active=true;fetch("/api/v1/public/mediation-application-documents",{headers:{Accept:"application/json"},cache:"no-store"}).then(async response=>{if(!response.ok)throw new Error("Unable to load application documents.");return response.json() as Promise<{data:PublicDocument[]}>}).then(result=>{if(active)setDocuments(result.data)}).catch(()=>{if(active)setDocuments([])}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
 return <section className="mediation-downloads" aria-label={bn?"আবেদন সংক্রান্ত ডকুমেন্ট":"Mediation application documents"}>
  <div className="mediation-downloads-heading"><strong>{bn?"প্রয়োজনীয় ডকুমেন্ট":"Application documents"}</strong><small>{bn?"প্রতিটি আবেদন ফরম PDF অথবা Word—যে ফরম্যাটে প্রয়োজন ডাউনলোড করুন।":"Download each application form in PDF or Word format, as available."}</small></div>
  {loading?<p className="mediation-download-empty" role="status">{bn?"আবেদন ফরম লোড হচ্ছে…":"Loading application forms…"}</p>:documents.length===0?<p className="mediation-download-empty" role="status">{bn?"অফিশিয়াল আবেদন ফরম বর্তমানে ডাউনলোডের জন্য প্রকাশিত নেই। অনুগ্রহ করে LLCA-এর সঙ্গে যোগাযোগ করুন।":"The official application forms are not currently available for download. Please contact LLCA before submitting a manual application."}</p>:<>
   {documents.map(document=>{const title=bn?document.title_bn:document.title;const description=bn?document.description_bn:document.description;const base="/api/v1/public/mediation-application-documents/"+document.id;return <article className="mediation-download-card" key={document.id}>
    <span className="mediation-download-pdf" aria-hidden="true">DOC</span><span className="mediation-download-copy"><strong>{title}</strong>{description&&<small>{description}</small>}<small>{bn?"উপলভ্য ফরম্যাট:":"Available formats:"}</small></span>
    <div className="mediation-download-actions">
     {document.original_filename&&<a className="mediation-download-action mediation-download-action-pdf" href={base+"/download"} aria-label={(bn?"PDF ডাউনলোড করুন: ":"Download PDF: ")+title}><span>PDF</span>{bn?"PDF ডাউনলোড":"Download PDF"}<small>{formatSize(document.size_bytes)}</small></a>}
     {document.word_original_filename&&<a className="mediation-download-action mediation-download-action-word" href={base+"/download-word"} aria-label={(bn?"Word ডাউনলোড করুন: ":"Download Word: ")+title}><span>{document.word_original_filename.toLowerCase().endsWith(".doc")?"DOC":"DOCX"}</span>{bn?"Word ডাউনলোড":"Download Word"}<small>{formatSize(document.word_size_bytes)}</small></a>}
    </div>
   </article>})}
   {missingForms.length>0&&<p className="mediation-download-empty" role="status">{bn?"এই ফরমগুলো বর্তমানে প্রকাশিত নেই: "+missingForms.map(form=>form.bn).join(" ও ")+"।":"These official forms are not currently published: "+missingForms.map(form=>form.en).join(", ")+"."}</p>}
  </>}
 </section>;
}
