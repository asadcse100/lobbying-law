"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Provider = { id:number; label:string; base_url:string; model:string; is_enabled:boolean; is_default:boolean; api_key_configured:boolean; api_key_masked:string|null };
type Agent = { id:number; slug:string; name:string; agent_type:string; description:string|null; is_enabled:boolean; provider_profile_id:number|null; provider:{id:number;label:string;model:string;is_enabled:boolean}|null };
type Knowledge = { id:number; type:string; locale:string; title:string; slug:string; published_at:string|null; edit_url:string };
type Activity = { id:number; agent_slug:string; provider_label:string|null; model:string|null; status:string; data_scope:string; locale:string|null; total_tokens:number; duration_ms:number; error_code:string|null; created_at:string };
type Summary = { agents_total:number; agents_enabled:number; providers_total:number; providers_enabled:number; knowledge_sources:number; runs_total:number; runs_failed:number; tokens_total:number; runtime:{reachable?:boolean;public_assistant_enabled?:boolean}; recent_activity:Activity[] };
type Security = { public_assistant_enabled_in_admin:boolean; runtime_gate_enabled:boolean; runtime_reachable:boolean; provider_configured:boolean; checks:Record<string,boolean>; release_note:string };

const tabs = [
  ["overview","Overview","সারসংক্ষেপ"],["providers","Providers","প্রোভাইডার"],
  ["agents","Agents","এজেন্ট"],["knowledge","Knowledge Base","জ্ঞানভান্ডার"],
  ["activity","Usage & Activity","ব্যবহার ও কার্যক্রম"],["security","AI Security","AI নিরাপত্তা"]
] as const;

export default function AdminAiManagement({ locale }:{locale:Locale}) {
  const bn=locale==="bn";
  const [tab,setTab]=useState("overview");
  const [summary,setSummary]=useState<Summary|null>(null);
  const [providers,setProviders]=useState<Provider[]>([]);
  const [agents,setAgents]=useState<Agent[]>([]);
  const [knowledge,setKnowledge]=useState<Knowledge[]>([]);
  const [activity,setActivity]=useState<Activity[]>([]);
  const [security,setSecurity]=useState<Security|null>(null);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [editId,setEditId]=useState<number|null>(null);
  const [testId,setTestId]=useState<number|null>(null);
  const blank={label:"",base_url:"https://api.openai.com/v1",model:"",api_key:"",is_enabled:false,is_default:false};
  const [form,setForm]=useState({...blank});

  const load=useCallback(async()=>{
    setLoading(true);setError("");
    try{
      const [o,p,a,k,l,s]=await Promise.all([
        apiRequest<{data:Summary}>("/api/v1/admin/ai/overview"),
        apiRequest<{data:Provider[]}>("/api/v1/admin/ai/providers"),
        apiRequest<{data:Agent[]}>("/api/v1/admin/ai/agents"),
        apiRequest<{data:Knowledge[]}>("/api/v1/admin/ai/knowledge"),
        apiRequest<{data:Activity[]}>("/api/v1/admin/ai/activity?per_page=50"),
        apiRequest<{data:Security}>("/api/v1/admin/ai/security")
      ]);
      setSummary(o.data);setProviders(p.data);setAgents(a.data);setKnowledge(k.data);setActivity(l.data);setSecurity(s.data);
    }catch(e){setError(e instanceof Error?e.message:"Could not load AI management.");}
    finally{setLoading(false);}
  },[]);
  useEffect(()=>{void Promise.resolve().then(load);},[load]);

  function edit(provider:Provider){
    setEditId(provider.id);
    setForm({label:provider.label,base_url:provider.base_url,model:provider.model,api_key:"",is_enabled:provider.is_enabled,is_default:provider.is_default});
    setNotice("");
  }
  function reset(){setEditId(null);setForm({...blank});}

  async function save(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setSaving(true);setError("");setNotice("");
    try{
      if(editId){
        await apiRequest("/api/v1/admin/ai/providers/"+editId,{method:"PATCH",body:{...form,api_key:form.api_key||undefined}});
      }else{
        await apiRequest("/api/v1/admin/ai/providers",{method:"POST",body:form});
      }
      setNotice(bn?"Provider সংরক্ষণ হয়েছে।":"Provider saved.");
      reset();await load();
    }catch(e){setError(e instanceof Error?e.message:"Unable to save provider.");}
    finally{setSaving(false);}
  }

  async function test(provider:Provider){
    setTestId(provider.id);setError("");setNotice("");
    try{
      const result=await apiRequest<{data:{selected_model_available:boolean};message:string}>("/api/v1/admin/ai/providers/"+provider.id+"/test",{method:"POST"});
      setNotice(result.message+" "+(result.data.selected_model_available?"Selected model available.":"Endpoint reachable; verify model ID."));
    }catch(e){setError(e instanceof Error?e.message:"Provider connection test failed.");}
    finally{setTestId(null);}
  }

  async function remove(provider:Provider){
    setError("");setNotice("");
    try{await apiRequest("/api/v1/admin/ai/providers/"+provider.id,{method:"DELETE"});setNotice("Provider deleted.");await load();}
    catch(e){setError(e instanceof Error?e.message:"Unable to delete provider.");}
  }

  async function updateAgent(agent:Agent,body:{is_enabled?:boolean;provider_profile_id?:number|null}){
    setError("");setNotice("");
    try{await apiRequest("/api/v1/admin/ai/agents/"+agent.id,{method:"PATCH",body});setNotice("Agent updated.");await load();}
    catch(e){setError(e instanceof Error?e.message:"Unable to update agent.");}
  }

  function date(value:string|null){if(!value)return "—";const d=new Date(value);return Number.isNaN(d.getTime())?"—":new Intl.DateTimeFormat(bn?"bn-BD":"en-GB",{timeZone:"Asia/Dhaka",dateStyle:"medium",timeStyle:"short"}).format(d);}
  function n(value:number){return (Number(value)||0).toLocaleString(bn?"bn-BD":"en-GB");}

  return <div className="admin-ai-page">
    <div className="admin-ai-heading">
      <div><span className="section-index">LLCA / INTELLIGENCE</span><h1>AI Management</h1><p>{bn?"AI Provider, Agent, Knowledge Base ও Usage নিয়ন্ত্রণ করুন।":"Manage approved AI providers, agents, knowledge sources and usage."}</p></div>
      <button type="button" className="admin-ai-secondary" onClick={()=>void load()} disabled={loading}>↻ {bn?"Refresh":"Refresh"}</button>
    </div>

    <nav className="admin-ai-tabs">
      {tabs.map(([id,en,bnLabel])=><button key={id} type="button" className={tab===id?"is-active":""} onClick={()=>setTab(id)}>{bn?bnLabel:en}</button>)}
    </nav>
    {error&&<div className="admin-ai-alert is-error">{error}</div>}
    {notice&&<div className="admin-ai-alert is-success">{notice}</div>}
    {loading&&!summary&&<div className="admin-ai-card">{bn?"লোড হচ্ছে…":"Loading…"}</div>}

    {tab==="overview"&&summary&&<section className="admin-ai-section">
      <div className="admin-ai-metrics">
        {[
          [bn?"মোট Agent":"Total agents",summary.agents_total],
          [bn?"সক্রিয় Agent":"Enabled agents",summary.agents_enabled],
          [bn?"Provider":"Providers",summary.providers_total],
          [bn?"Knowledge Source":"Knowledge sources",summary.knowledge_sources],
          [bn?"Execution":"Executions",summary.runs_total],
          [bn?"মোট Tokens":"Total tokens",summary.tokens_total]
        ].map(([label,value])=><article className="admin-ai-metric" key={String(label)}><span>{label}</span><strong>{n(Number(value))}</strong></article>)}
      </div>
      <div className="admin-ai-grid">
        <article className="admin-ai-card"><h2>{bn?"Runtime Status":"Runtime status"}</h2>
          <div className="admin-ai-line"><span>FastAPI</span><b className={summary.runtime?.reachable?"is-good":"is-bad"}>{summary.runtime?.reachable?"Reachable":"Unavailable"}</b></div>
          <div className="admin-ai-line"><span>Runtime gate</span><b>{summary.runtime?.public_assistant_enabled?"ON":"OFF"}</b></div>
          <div className="admin-ai-line"><span>Providers enabled</span><b>{summary.providers_enabled}</b></div>
          <div className="admin-ai-line"><span>Failed / blocked</span><b>{summary.runs_failed}</b></div>
        </article>
        <article className="admin-ai-card"><h2>{bn?"সাম্প্রতিক কার্যক্রম":"Recent activity"}</h2>
          {summary.recent_activity?.length?summary.recent_activity.map(row=><div className="admin-ai-line" key={row.id}><span>{row.agent_slug}<small>{date(row.created_at)}</small></span><b>{n(row.total_tokens)} tokens</b></div>):<p className="admin-ai-muted">No activity recorded yet.</p>}
        </article>
      </div>
    </section>}

    {tab==="providers"&&<section className="admin-ai-section">
      <div className="admin-ai-section-title"><div><h2>{bn?"Model Provider Configuration":"Model provider configuration"}</h2><p>{bn?"Cloud অথবা allowlisted private OpenAI-compatible endpoint যোগ করুন।":"Add a cloud or allowlisted private OpenAI-compatible endpoint."}</p></div><button className="admin-ai-primary" type="button" onClick={reset}>＋ {bn?"নতুন Provider":"Add provider"}</button></div>
      <div className="admin-ai-grid admin-ai-provider-layout">
        <div className="admin-ai-stack">
          {providers.map(p=><article className="admin-ai-card" key={p.id}>
            <div className="admin-ai-line"><strong>{p.label}</strong><span className={p.is_enabled?"is-good":"is-muted"}>{p.is_enabled?"Enabled":"Disabled"} {p.is_default?"· Default":""}</span></div>
            <p>{p.model}</p><small className="admin-ai-url">{p.base_url}</small>
            <p className="admin-ai-muted">{p.api_key_configured?"API key encrypted and stored":"API key not configured"}</p>
            <div className="admin-ai-actions"><button type="button" onClick={()=>edit(p)}>Edit</button><button type="button" onClick={()=>void test(p)} disabled={!p.is_enabled||testId===p.id}>{testId===p.id?"Testing…":"Test connection"}</button><button className="is-danger" type="button" onClick={()=>void remove(p)}>Delete</button></div>
          </article>)}
          {!providers.length&&<div className="admin-ai-empty">{bn?"এখনো কোনো provider নেই।":"No providers configured yet."}</div>}
        </div>
        <form className="admin-ai-card admin-ai-form" onSubmit={save}>
          <h2>{editId?(bn?"Provider সম্পাদনা":"Edit provider"):(bn?"Provider যোগ করুন":"Add provider")}</h2>
          <label>Provider name<input value={form.label} required onChange={e=>setForm(v=>({...v,label:e.target.value}))}/></label>
          <label>Base URL<input value={form.base_url} required onChange={e=>setForm(v=>({...v,base_url:e.target.value}))}/></label>
          <label>Model ID<input value={form.model} required onChange={e=>setForm(v=>({...v,model:e.target.value}))}/></label>
          <label>API Key<input type="password" autoComplete="new-password" value={form.api_key} required={!editId} placeholder={editId?"Leave blank to keep current key":"Enter provider API key"} onChange={e=>setForm(v=>({...v,api_key:e.target.value}))}/></label>
          <label className="admin-ai-check"><input type="checkbox" checked={form.is_enabled} onChange={e=>setForm(v=>({...v,is_enabled:e.target.checked}))}/>Enable provider</label>
          <label className="admin-ai-check"><input type="checkbox" checked={form.is_default} onChange={e=>setForm(v=>({...v,is_default:e.target.checked}))}/>Set as default</label>
          <p className="admin-ai-muted">API keys are encrypted at rest and never returned in full. Provider hosts must be approved in AI_ALLOWED_PROVIDER_HOSTS.</p>
          <div className="admin-ai-actions"><button className="admin-ai-primary" type="submit" disabled={saving}>{saving?"Saving…":"Save provider"}</button><button type="button" onClick={reset}>Reset</button></div>
        </form>
      </div>
    </section>}

    {tab==="agents"&&<section className="admin-ai-section">
      <div className="admin-ai-section-title"><div><h2>{bn?"Agent Management":"Agent management"}</h2><p>{bn?"Agent চালু/বন্ধ এবং Provider নির্ধারণ করুন।":"Enable agents and assign approved providers."}</p></div></div>
      <div className="admin-ai-grid">{agents.map(a=><article className="admin-ai-card admin-ai-agent-card" key={a.id}>
        <div className="admin-ai-line"><strong>{a.name}</strong><span className={a.is_enabled?"is-good":"is-muted"}>{a.is_enabled?"Enabled":"Disabled"}</span></div>
        <p>{a.description}</p><small className="admin-ai-muted">{a.slug} · {a.agent_type}</small>
        <label className="admin-ai-select-label">Assigned provider<select value={a.provider_profile_id??""} onChange={e=>void updateAgent(a,{provider_profile_id:e.target.value?Number(e.target.value):null})}>
          <option value="">Use default provider</option>{providers.map(p=><option key={p.id} value={p.id} disabled={!p.is_enabled}>{p.label} · {p.model}</option>)}
        </select></label>
        <label className="admin-ai-check"><input type="checkbox" checked={a.is_enabled} onChange={e=>void updateAgent(a,{is_enabled:e.target.checked})}/>Enable agent</label>
        <div className="admin-ai-scope">PUBLIC ONLY · NO CASE ACCESS · NO EXTERNAL ACTIONS</div>
      </article>)}</div>
      <div className="admin-ai-notice">Only the Public Mediation Assistant is implemented in this release. Internal agents require separate access policies and approval workflows.</div>
    </section>}

    {tab==="knowledge"&&<section className="admin-ai-section">
      <div className="admin-ai-section-title"><div><h2>Published Knowledge Sources</h2><p>Only published FAQ, resource, publication and announcement entries are available to the public assistant.</p></div><Link className="admin-ai-primary" href={"/"+locale+"/admin/cms"}>Open CMS ↗</Link></div>
      <div className="admin-ai-table-wrap"><table className="admin-ai-table"><thead><tr><th>Title</th><th>Type</th><th>Locale</th><th>Published</th><th>Action</th></tr></thead><tbody>
        {knowledge.map(k=><tr key={k.id}><td><strong>{k.title}</strong><small>{k.slug}</small></td><td>{k.type}</td><td>{k.locale.toUpperCase()}</td><td>{date(k.published_at)}</td><td><Link href={"/"+locale+k.edit_url}>Edit in CMS ↗</Link></td></tr>)}
        {!knowledge.length&&<tr><td colSpan={5}>No published sources found.</td></tr>}
      </tbody></table></div>
      <p className="admin-ai-muted">Edit and publish knowledge through CMS. Private case files and client documents are not indexed here.</p>
    </section>}

    {tab==="activity"&&<section className="admin-ai-section">
      <div className="admin-ai-section-title"><div><h2>Usage & Activity</h2><p>Metadata only. Prompts and generated answers are not stored in the activity log.</p></div></div>
      <div className="admin-ai-table-wrap"><table className="admin-ai-table"><thead><tr><th>Time</th><th>Agent / Provider</th><th>Status</th><th>Scope</th><th>Tokens</th><th>Duration</th><th>Error</th></tr></thead><tbody>
        {activity.map(a=><tr key={a.id}><td>{date(a.created_at)}</td><td><strong>{a.agent_slug}</strong><small>{a.provider_label??"—"} · {a.model??"—"}</small></td><td><span className={"admin-ai-status "+a.status}>{a.status}</span></td><td>{a.data_scope}</td><td>{n(a.total_tokens)}</td><td>{a.duration_ms} ms</td><td>{a.error_code??"—"}</td></tr>)}
        {!activity.length&&<tr><td colSpan={7}>No activity recorded yet.</td></tr>}
      </tbody></table></div>
      <div className="admin-ai-notice">Estimated cost is not calculated yet. Add verified provider rate cards before displaying monetary estimates.</div>
    </section>}

    {tab==="security"&&security&&<section className="admin-ai-section">
      <div className="admin-ai-section-title"><div><h2>AI Security & Data Boundaries</h2><p>Public assistant release gates and current security controls.</p></div></div>
      <div className="admin-ai-grid">
        <article className="admin-ai-card"><h2>Release gates</h2>
          <div className="admin-ai-line"><span>Admin agent switch</span><b>{security.public_assistant_enabled_in_admin?"ON":"OFF"}</b></div>
          <div className="admin-ai-line"><span>Private runtime gate</span><b>{security.runtime_gate_enabled?"ON":"OFF"}</b></div>
          <div className="admin-ai-line"><span>FastAPI reachable</span><b>{security.runtime_reachable?"YES":"NO"}</b></div>
          <div className="admin-ai-line"><span>Provider configured</span><b>{security.provider_configured?"YES":"NO"}</b></div>
          <p className="admin-ai-muted">{security.release_note}</p>
        </article>
        <article className="admin-ai-card"><h2>Data protection</h2>
          {Object.entries(security.checks).map(([key,value])=><div className="admin-ai-line" key={key}><span>{key.replaceAll("_"," ")}</span><b className={value?"is-good":"is-bad"}>{value?"✓":"✕"}</b></div>)}
          <div className="admin-ai-notice">No case data, client documents, privileged communications or financial records are available to this public assistant.</div>
        </article>
      </div>
    </section>}
  </div>;
}
