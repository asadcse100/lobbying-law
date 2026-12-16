"use client";
import {useCallback,useEffect,useState,type FormEvent} from "react";
import type {Locale} from "@/lib/locale";
import {apiRequest} from "@/lib/api-client";
type Partner={id:number;name:string;registration_number:string|null;status:string;users_count:number;users:Array<{id:number;name:string;email:string;role:string}>};
type CaseOption={id:number;reference:string;title:string;status:string};
type PartnerUser={id:number;name:string;email:string};
type PartnerOrg={id:number;name:string;users:PartnerUser[]};
type Assignment={id:number;case_id:number;case_reference:string;case_title:string;organization:string;partner_user_id:number;partner_name:string;partner_email:string;access_level:string;status:string;accepted_at:string|null};
type Options={cases:CaseOption[];organizations:PartnerOrg[];assignments:Assignment[]};
export default function AdminPartnerManager({locale}:{locale:Locale}){
 const bn=locale==="bn";
 const [items,setItems]=useState<Partner[]>([]),[options,setOptions]=useState<Options>({cases:[],organizations:[],assignments:[]});
 const [name,setName]=useState(""),[reg,setReg]=useState(""),[caseId,setCaseId]=useState(""),[orgId,setOrgId]=useState(""),[partnerId,setPartnerId]=useState(""),[access,setAccess]=useState("shared_documents");
 const [error,setError]=useState(""),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
 const availableUsers=options.organizations.find(o=>String(o.id)===orgId)?.users??[];
 const load=useCallback(async()=>{
  const [directory,assignmentOptions]=await Promise.all([
   apiRequest<{data:{data:Partner[]}}>("/api/v1/admin/partners"),
   apiRequest<{data:Options}>("/api/v1/admin/partners/assignment-options")
  ]);
  setItems(directory.data.data);setOptions(assignmentOptions.data);
 },[]);
 useEffect(()=>{let active=true;void Promise.all([
  apiRequest<{data:{data:Partner[]}}>("/api/v1/admin/partners"),
  apiRequest<{data:Options}>("/api/v1/admin/partners/assignment-options")
 ]).then(([directory,assignmentOptions])=>{if(!active)return;setItems(directory.data.data);setOptions(assignmentOptions.data);})
 .catch(e=>{if(active)setError(e instanceof Error?e.message:"Cannot load partner management.");});
 return()=>{active=false;};},[]);
 async function create(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setError("");setNotice("");
  try{await apiRequest("/api/v1/admin/partners",{method:"POST",csrf:true,body:{name,registration_number:reg||null}});
   setName("");setReg("");setNotice(bn?"পার্টনার প্রতিষ্ঠান তৈরি হয়েছে।":"Partner organisation created.");await load();
  }catch(x){setError(x instanceof Error?x.message:"Cannot create partner.");}finally{setBusy(false);}
 }
 async function assign(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setError("");setNotice("");
  try{await apiRequest("/api/v1/admin/cases/"+caseId+"/partner-assignments",{method:"POST",csrf:true,body:{organization_id:Number(orgId),partner_user_id:Number(partnerId),access_level:access}});
   setNotice(bn?"কেসে পার্টনার access assign হয়েছে।":"Partner access assigned. The partner must accept the invitation.");setPartnerId("");await load();
  }catch(x){setError(x instanceof Error?x.message:"Could not assign partner access.");}finally{setBusy(false);}
 }
 async function revoke(a:Assignment){
  setBusy(true);setError("");setNotice("");
  try{await apiRequest("/api/v1/admin/cases/"+a.case_id+"/partner-assignments/"+a.id,{method:"DELETE",csrf:true});setNotice(bn?"প্রবেশাধিকার প্রত্যাহার হয়েছে।":"Partner access revoked.");await load();}
  catch(x){setError(x instanceof Error?x.message:"Could not revoke access.");}finally{setBusy(false);}
 }
 return <div className="admin-management-page">
  <div className="dashboard-top"><div><span className="section-index">RELATIONSHIPS / PARTNERS</span><h2>{bn?"পার্টনার ব্যবস্থাপনা":"Partner management"}</h2><p>{bn?"প্রতিষ্ঠান, partner account এবং কেসভিত্তিক access একই জায়গা থেকে নিয়ন্ত্রণ করুন।":"Manage organisations, partner accounts and case-specific access in one place."}</p></div></div>
  {error&&<p className="form-error" role="alert">{error}</p>}{notice&&<p className="form-success">{notice}</p>}
  <section className="admin-management-card"><div className="admin-management-heading"><h3>{bn?"নতুন পার্টনার প্রতিষ্ঠান":"Register a partner organisation"}</h3></div>
   <form className="admin-management-form" onSubmit={create}><label>{bn?"প্রতিষ্ঠানের নাম":"Organisation name"}<input value={name} onChange={e=>setName(e.target.value)} required/></label><label>{bn?"নিবন্ধন নম্বর":"Registration number"}<input value={reg} onChange={e=>setReg(e.target.value)}/></label><button className="button" disabled={busy}>{busy?"Saving…":bn?"তৈরি করুন":"Create partner"}</button></form>
  </section>
  <section className="admin-management-card"><div className="admin-management-heading"><h3>{bn?"কেসে পার্টনার assign করুন":"Assign a partner to a case"}</h3><p>{bn?"প্রথমে Users & Roles-এ partner_user account তৈরি করে প্রতিষ্ঠান যুক্ত করুন। তারপর নির্দিষ্ট কেসের access দিন।":"Create a partner_user account in Users & Roles and attach the organisation first. Then assign access to a specific case."}</p></div>
   <form className="admin-management-form" onSubmit={assign}>
    <label>Case<select required value={caseId} onChange={e=>setCaseId(e.target.value)}><option value="">Select a case</option>{options.cases.map(c=><option value={c.id} key={c.id}>{c.reference} · {c.title}</option>)}</select></label>
    <label>Partner organisation<select required value={orgId} onChange={e=>{setOrgId(e.target.value);setPartnerId("");}}><option value="">Select organisation</option>{options.organizations.map(o=><option value={o.id} key={o.id}>{o.name}</option>)}</select></label>
    <label>Partner user<select required value={partnerId} onChange={e=>setPartnerId(e.target.value)} disabled={!orgId}><option value="">Select member</option>{availableUsers.map(u=><option value={u.id} key={u.id}>{u.name} · {u.email}</option>)}</select></label>
    <label>Access level<select value={access} onChange={e=>setAccess(e.target.value)}><option value="summary_only">Case summary only</option><option value="shared_documents">Summary and partner-shared documents</option></select></label>
    <button className="button" type="submit" disabled={busy||!caseId||!orgId||!partnerId}>{busy?"Saving…":bn?"Access assign করুন":"Assign case access"}</button>
   </form>
  </section>
  <section className="admin-management-card"><div className="admin-management-heading"><h3>{bn?"সক্রিয় ও অপেক্ষমাণ assignment":"Active and pending assignments"}</h3></div>
   <div className="admin-management-table-wrap"><table className="admin-management-table"><thead><tr><th>Case</th><th>Partner</th><th>Access</th><th>Status</th><th>Action</th></tr></thead><tbody>
    {options.assignments.map(a=><tr key={a.id}><td><strong>{a.case_reference}</strong><small>{a.case_title}</small></td><td><strong>{a.partner_name}</strong><small>{a.organization} · {a.partner_email}</small></td><td>{a.access_level.replaceAll("_"," ")}</td><td>{a.status}</td><td><button type="button" className="button button-outline button-small danger" disabled={busy} onClick={()=>void revoke(a)}>Revoke</button></td></tr>)}
    {!options.assignments.length&&<tr><td colSpan={5}>{bn?"কোনো assignment নেই।":"No partner assignments yet."}</td></tr>}
   </tbody></table></div>
  </section>
  <section className="admin-management-card"><div className="admin-management-heading"><h3>{bn?"পার্টনার ডিরেক্টরি":"Partner directory"}</h3></div>
   <div className="admin-management-table-wrap"><table className="admin-management-table"><thead><tr><th>Organisation</th><th>Registration</th><th>Users</th><th>Partner accounts</th></tr></thead><tbody>
    {items.map(i=><tr key={i.id}><td><strong>{i.name}</strong><small>{i.status}</small></td><td>{i.registration_number??"—"}</td><td>{i.users_count}</td><td>{i.users.filter(u=>u.role==="partner_user").map(u=><small key={u.id}>{u.name} · {u.email}<br/></small>)}</td></tr>)}
    {!items.length&&<tr><td colSpan={4}>No partner organisations.</td></tr>}
   </tbody></table></div>
  </section>
 </div>;
}
