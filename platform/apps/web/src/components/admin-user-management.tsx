"use client";
import {useCallback,useEffect,useMemo,useState,type FormEvent} from "react";
import type {Locale} from "@/lib/locale";
import {apiRequest} from "@/lib/api-client";
type Role={code:string;name:string;category:string;description:string;permissions:string[]};
type Org={id:number;name:string};
type User={id:number;name:string;email:string;role:string;role_name:string;is_active:boolean;mfa_enabled:boolean;organization_id:number|null;organization_name:string|null};
type Profile={data:{user:{id:number;role:string}}};
type UserPage={data:{data:User[]}};
type RoleResponse={data:Role[];partner_organizations:Org[];client_organizations:Org[]};
export default function AdminUserManagement({locale}:{locale:Locale}){
 const bn=locale==="bn";
 const [items,setItems]=useState<User[]>([]),[roles,setRoles]=useState<Role[]>([]),[orgs,setOrgs]=useState<Org[]>([]),[partners,setPartners]=useState<Org[]>([]);
 const [self,setSelf]=useState(0),[actorRole,setActorRole]=useState(""),[q,setQ]=useState(""),[filter,setFilter]=useState("");
 const [name,setName]=useState(""),[email,setEmail]=useState(""),[role,setRole]=useState("intake_officer"),[org,setOrg]=useState(""),[password,setPassword]=useState(""),[confirm,setConfirm]=useState("");
 const [roleDrafts,setRoleDrafts]=useState<Record<number,string>>({}),[orgDrafts,setOrgDrafts]=useState<Record<number,string>>({});
 const [error,setError]=useState(""),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
 const needOrg=role==="partner_user"||role==="client",available=role==="partner_user"?partners:orgs;
 const load=useCallback(async()=>{
  const [u,r,m]=await Promise.all([
   apiRequest<UserPage>("/api/v1/admin/users?search="+encodeURIComponent(q)+(filter?"&role="+filter:"")),
   apiRequest<RoleResponse>("/api/v1/admin/roles"),
   apiRequest<Profile>("/api/v1/auth/me")
  ]);
  setItems(u.data.data);setRoles(r.data);setRole(current=>r.data.some(candidate=>candidate.code===current)?current:(r.data[0]?.code??'client'));setPartners(r.partner_organizations??[]);setOrgs(r.client_organizations??[]);setSelf(m.data.user.id);setActorRole(m.data.user.role);
 },[q,filter]);
 useEffect(()=>{let active=true;void Promise.all([
  apiRequest<UserPage>("/api/v1/admin/users?search="+encodeURIComponent(q)+(filter?"&role="+filter:"")),
  apiRequest<RoleResponse>("/api/v1/admin/roles"),
  apiRequest<Profile>("/api/v1/auth/me")
 ]).then(([u,r,m])=>{if(!active)return;setItems(u.data.data);setRoles(r.data);setRole(current=>r.data.some(candidate=>candidate.code===current)?current:(r.data[0]?.code??'client'));setPartners(r.partner_organizations??[]);setOrgs(r.client_organizations??[]);setSelf(m.data.user.id);setActorRole(m.data.user.role);})
 .catch(e=>{if(active)setError(e instanceof Error?e.message:"Could not load users.");});
 return()=>{active=false;};},[q,filter]);
 async function create(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setError("");setNotice("");
  try{
   await apiRequest("/api/v1/admin/users",{method:"POST",csrf:true,body:{name,email,role,password,password_confirmation:confirm,...(needOrg&&org?{organization_id:Number(org)}:{})}});
   setName("");setEmail("");setPassword("");setConfirm("");setOrg("");setNotice(bn?"অ্যাকাউন্ট তৈরি হয়েছে। MFA enrolment প্রয়োজন।":"Account created. MFA enrolment is required.");await load();
  }catch(x){setError(x instanceof Error?x.message:"Could not create user.");}finally{setBusy(false);}
 }
 async function update(u:User,body:Record<string,unknown>){
  setBusy(true);setError("");setNotice("");
  try{await apiRequest("/api/v1/admin/users/"+u.id,{method:"PATCH",csrf:true,body});await load();setNotice("User access updated.");}
  catch(x){setError(x instanceof Error?x.message:"Could not update user.");}finally{setBusy(false);}
 }
 async function saveRole(u:User){
  const newRole=roleDrafts[u.id]??u.role,needs=newRole==="partner_user"||newRole==="client";
  const selectedOrg=orgDrafts[u.id]??(u.organization_id?String(u.organization_id):"");
  if(needs&&!selectedOrg){setError("Select an organisation before changing this account role.");return;}
  await update(u,{role:newRole,...(needs?{organization_id:Number(selectedOrg)}:{})});
 }
 const roleMap=useMemo(()=>new Map(roles.map(r=>[r.code,r])),[roles]);
 return <div className="admin-management-page">
  <div className="dashboard-top"><div><span className="section-index">ADMINISTRATION / IDENTITY</span><h2>{bn?"ইউজার ও রোল ব্যবস্থাপনা":"Users & role management"}</h2><p>{bn?"স্টাফ, ক্লায়েন্ট ও পার্টনারের account, role, organisation, access এবং MFA পরিচালনা করুন।":"Manage staff, client and partner accounts, roles, organisations, access and MFA enrolment."}</p></div></div>
  {error&&<p className="form-error" role="alert">{error}</p>}{notice&&<p className="form-success">{notice}</p>}
  <section className="admin-management-card"><div className="admin-management-heading"><h3>{bn?"নতুন অ্যাকাউন্ট":"Create account"}</h3><p>{bn?"কমপক্ষে ১৪ অক্ষরের পাসওয়ার্ড; protected access-এর আগে MFA প্রয়োজন।":"Use a 14-character password; MFA is required before protected access."}</p></div>
   <form className="admin-management-form" onSubmit={create}>
    <label>Name<input value={name} onChange={e=>setName(e.target.value)} required/></label><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
    <label>Role<select value={role} onChange={e=>{setRole(e.target.value);setOrg("");}}>{roles.filter(r=>actorRole==="super_admin"||!["super_admin","admin"].includes(r.code)).map(r=><option key={r.code} value={r.code}>{r.name}</option>)}</select></label>
    {needOrg&&<label>Organisation<select value={org} onChange={e=>setOrg(e.target.value)} required><option value="">Select organisation</option>{available.map(o=><option value={o.id} key={o.id}>{o.name}</option>)}</select></label>}
    <label>Password<input type="password" minLength={14} value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="new-password"/></label>
    <label>Confirm password<input type="password" minLength={14} value={confirm} onChange={e=>setConfirm(e.target.value)} required autoComplete="new-password"/></label>
    <button className="button" disabled={busy||(needOrg&&!org)} type="submit">{busy?"Saving…":bn?"অ্যাকাউন্ট তৈরি করুন":"Create account"}</button>
   </form>
  </section>
  <section className="admin-management-card"><div className="admin-management-heading"><h3>{bn?"অ্যাকাউন্ট তালিকা":"Account directory"}</h3></div>
   <div className="admin-management-filters"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search by name or email"/><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All roles</option>{roles.map(r=><option key={r.code} value={r.code}>{r.name}</option>)}</select><button type="button" className="button button-outline" onClick={()=>void load()}>Refresh</button></div>
   <div className="admin-management-table-wrap"><table className="admin-management-table"><thead><tr><th>User</th><th>Role & organisation</th><th>MFA</th><th>Status</th><th>Role action</th><th>Account</th></tr></thead><tbody>
    {items.map(u=>{const target=roleDrafts[u.id]??u.role;const requiresOrg=target==="partner_user"||target==="client";const orgOptions=target==="partner_user"?partners:orgs;const selectedOrg=orgDrafts[u.id]??(u.organization_id?String(u.organization_id):"");const changed=target!==u.role||(requiresOrg&&selectedOrg!==String(u.organization_id??""));return <tr key={u.id}>
     <td><strong>{u.name}</strong><small>{u.email}</small></td>
     <td><select value={target} disabled={busy||u.id===self} onChange={e=>setRoleDrafts(p=>({...p,[u.id]:e.target.value}))}>{roles.filter(r=>actorRole==="super_admin"||!["super_admin","admin"].includes(r.code)).map(r=><option key={r.code} value={r.code}>{r.name}</option>)}</select>
      {requiresOrg&&<select value={selectedOrg} disabled={busy||u.id===self} onChange={e=>setOrgDrafts(p=>({...p,[u.id]:e.target.value}))}><option value="">Select organisation</option>{orgOptions.map(o=><option value={o.id} key={o.id}>{o.name}</option>)}</select>}
      {!requiresOrg&&u.organization_name&&<small>{u.organization_name}</small>}
     </td>
     <td><span className={u.mfa_enabled?"admin-state-good":"admin-state-warn"}>{u.mfa_enabled?"Enabled":"Pending"}</span></td>
     <td>{u.is_active?"Active":"Inactive"}</td>
     <td><button className="button button-outline button-small" disabled={busy||u.id===self||!changed} onClick={()=>void saveRole(u)}>Save role</button></td>
     <td><button className="button button-outline button-small" disabled={busy||u.id===self} onClick={()=>void update(u,{is_active:!u.is_active})}>{u.is_active?"Disable":"Enable"}</button></td>
    </tr>})}
    {!items.length&&<tr><td colSpan={6}>No users found.</td></tr>}
   </tbody></table></div>
  </section>
  <section className="admin-management-card"><div className="admin-management-heading"><h3>{bn?"Role permission matrix":"Role permission matrix"}</h3><p>{bn?"প্রতিটি role-এর কার্যকর permission দেখতে পারবেন। Privileged admin role assign করার অধিকার শুধু Super Admin-এর।":"Review each role's effective permissions. Only a Super Admin can assign privileged administrator roles."}</p></div>
   <div className="admin-role-matrix">{roles.map(r=><article key={r.code}><div><strong>{r.name}</strong><small>{r.description}</small></div><div className="admin-role-permissions">{r.permissions.map(p=><span key={p}>{p}</span>)}</div></article>)}</div>
  </section>
 </div>;
}
