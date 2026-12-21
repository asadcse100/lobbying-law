"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type LegalType="privacy_policy"|"terms_of_use"|"disclaimer"|"cookie_notice";
type LegalEntry={id:number;title:string;excerpt:string|null;body:string|null;published_at:string|null;metadata:Record<string,unknown>|null};

export default function ManagedLegalPage({locale,type,fallback}:{locale:Locale;type:LegalType;fallback:ReactNode}){
  const bn=locale==="bn";
  const [entry,setEntry]=useState<LegalEntry|null>(null);
  const [loaded,setLoaded]=useState(false);
  useEffect(()=>{
    let active=true;
    apiRequest<{data:LegalEntry[]}>("/api/v1/public/content?type="+type+"&locale="+locale)
      .then(result=>{if(active)setEntry(result.data[0]??null)})
      .catch(()=>{if(active)setEntry(null)})
      .finally(()=>{if(active)setLoaded(true)});
    return()=>{active=false};
  },[locale,type]);

  if(!loaded||!entry)return <>{fallback}</>;
  const labels:Record<LegalType,string> = {
    privacy_policy:"LEGAL / PRIVACY",
    terms_of_use:"LEGAL / TERMS",
    disclaimer:"LEGAL / DISCLAIMER",
    cookie_notice:"LEGAL / COOKIES",
  };
  const effectiveDate=String(entry.metadata?.effective_date??"");
  const version=String(entry.metadata?.version??"");
  return <div className="inner-page managed-legal-page legal-notice-page">
    <section className="inner-hero">
      <span className="section-index">{labels[type]}</span>
      <h1>{entry.title}</h1>
      {entry.excerpt&&<p>{entry.excerpt}</p>}
      <div className="managed-legal-meta">
        {effectiveDate&&<span>{bn?"কার্যকর: ":"Effective: "}{new Date(effectiveDate+"T00:00:00").toLocaleDateString(bn?"bn-BD":"en-GB",{day:"numeric",month:"long",year:"numeric"})}</span>}
        {version&&<span>{bn?"সংস্করণ ":"Version "}{version}</span>}
      </div>
    </section>
    <section className="section-block managed-legal-body rich-content-rendered legal-document" dangerouslySetInnerHTML={{__html:entry.body??""}} />
  </div>;
}
