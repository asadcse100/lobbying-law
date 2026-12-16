<?php
namespace App\Http\Controllers\Api\V1\Admin;
use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use App\Models\CasePartnerAssignment;
use App\Models\MediationCase;
use App\Models\Organization;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
class AdminPartnerController extends Controller {
 public function index(Request $request):JsonResponse {
  $items=Organization::query()->where('type','partner')->withCount('users')->with('users:id,name,email,role')
   ->when($request->filled('search'),fn($q)=>$q->where('name','like','%'.trim((string)$request->query('search')).'%'))
   ->orderBy('name')->paginate(25);
  return response()->json(['data'=>$items]);
 }
 public function store(Request $request):JsonResponse {
  $data=$request->validate([
   'name'=>['required','string','min:2','max:190'],
   'registration_number'=>['nullable','string','max:100','unique:organizations,registration_number']
  ]);
  $organization=Organization::query()->create([
   'name'=>trim($data['name']),'type'=>'partner','registration_number'=>$data['registration_number']??null,'status'=>'active'
  ]);
  AdminAuditLog::query()->create([
   'user_id'=>$request->user()->id,'action'=>'partner.organization.created','subject_type'=>'Organization','subject_id'=>$organization->id,
   'after_payload'=>['name'=>$organization->name,'type'=>'partner'],
   'ip_address'=>$request->ip(),'user_agent'=>substr((string)$request->userAgent(),0,500),'created_at'=>now()
  ]);
  return response()->json(['data'=>$organization],201);
 }
 public function assignmentOptions():JsonResponse {
  $cases=MediationCase::query()->whereNotIn('status',['settled','closed','withdrawn'])
   ->orderByDesc('id')->get(['id','reference','title','status']);
  $organizations=Organization::query()->where('type','partner')->where('status','active')
   ->with(['users'=>fn($q)=>$q->where('role','partner_user')->where('is_active',true)->wherePivotNotNull('accepted_at')->wherePivotNull('revoked_at')->orderBy('name')])
   ->orderBy('name')->get(['id','name'])->map(fn(Organization $org)=>[
    'id'=>$org->id,'name'=>$org->name,'users'=>$org->users->map(fn($user)=>['id'=>$user->id,'name'=>$user->name,'email'=>$user->email])->values()
   ])->values();
  $assignments=CasePartnerAssignment::query()->with([
    'mediationCase:id,reference,title,status','organization:id,name','partner:id,name,email'
   ])->whereNull('revoked_at')->latest()->get()->map(fn(CasePartnerAssignment $a)=>[
    'id'=>$a->id,'case_id'=>$a->mediation_case_id,'case_reference'=>$a->mediationCase?->reference,
    'case_title'=>$a->mediationCase?->title,'organization'=>$a->organization?->name,
    'partner_user_id'=>$a->partner_user_id,'partner_name'=>$a->partner?->name,
    'partner_email'=>$a->partner?->email,'access_level'=>$a->access_level,
    'status'=>$a->status,'accepted_at'=>$a->accepted_at
   ])->values();
  return response()->json(['data'=>['cases'=>$cases,'organizations'=>$organizations,'assignments'=>$assignments]]);
 }
 public function assign(Request $request,MediationCase $case):JsonResponse {
  abort_if(in_array($case->status,['settled','closed','withdrawn'],true),409,'Partner access cannot be assigned to a closed case.');
  $data=$request->validate([
   'organization_id'=>['required','integer',Rule::exists('organizations','id')->where('type','partner')->where('status','active')],
   'partner_user_id'=>['required','integer',Rule::exists('users','id')->where('role','partner_user')->where('is_active',true)],
   'access_level'=>['required',Rule::in(['summary_only','shared_documents'])]
  ]);
  $member=DB::table('organization_user')->where('organization_id',$data['organization_id'])->where('user_id',$data['partner_user_id'])->whereNotNull('accepted_at')->whereNull('revoked_at')->exists();
  if(!$member)return response()->json(['message'=>'The selected partner user is not an active member of this organisation.'],422);
  $assignment=CasePartnerAssignment::query()->where('mediation_case_id',$case->id)->where('partner_user_id',$data['partner_user_id'])->first();
  $before=$assignment?->only(['organization_id','access_level','status','accepted_at','revoked_at'])??[];
  $assignment??=new CasePartnerAssignment();
  $assignment->fill([
   'mediation_case_id'=>$case->id,'organization_id'=>$data['organization_id'],'partner_user_id'=>$data['partner_user_id'],
   'assigned_by'=>$request->user()->id,'access_level'=>$data['access_level'],'status'=>'pending','accepted_at'=>null,'revoked_at'=>null
  ]);
  $assignment->save();
  $this->audit($request,'partner.case_assignment.created',$case,$before,['partner_user_id'=>$assignment->partner_user_id,'organization_id'=>$assignment->organization_id,'access_level'=>$assignment->access_level,'status'=>'pending']);
  return response()->json(['data'=>$assignment],201);
 }
 public function revoke(Request $request,MediationCase $case,CasePartnerAssignment $assignment):JsonResponse {
  abort_unless($assignment->mediation_case_id===$case->id,404);
  $before=['partner_user_id'=>$assignment->partner_user_id,'status'=>$assignment->status];
  $assignment->forceFill(['status'=>'revoked','revoked_at'=>now()])->save();
  $this->audit($request,'partner.case_assignment.revoked',$case,$before,['status'=>'revoked']);
  return response()->json(['message'=>'Partner access revoked.']);
 }
 private function audit(Request $request,string $action,MediationCase $case,array $before,array $after):void {
  AdminAuditLog::query()->create([
   'user_id'=>$request->user()->id,'action'=>$action,'subject_type'=>'MediationCase','subject_id'=>$case->id,
   'before_payload'=>$before?:null,'after_payload'=>$after?:null,'ip_address'=>$request->ip(),
   'user_agent'=>substr((string)$request->userAgent(),0,500),'created_at'=>now()
  ]);
 }
}
