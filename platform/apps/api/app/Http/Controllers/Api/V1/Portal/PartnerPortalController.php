<?php
namespace App\Http\Controllers\Api\V1\Portal;
use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use App\Models\CasePartnerAssignment;
use App\Models\MediationCase;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;
class PartnerPortalController extends Controller {
 public function index(Request $request):JsonResponse {
  $items=CasePartnerAssignment::query()->with(['mediationCase:id,reference,title,status,created_at','organization:id,name'])
   ->where('partner_user_id',$request->user()->id)->whereNull('revoked_at')
   ->whereHas('organization',fn($q)=>$q->where('status','active'))
   ->whereExists(fn($q)=>$q->selectRaw('1')->from('organization_user as ou')->whereColumn('ou.organization_id','case_partner_assignments.organization_id')->whereColumn('ou.user_id','case_partner_assignments.partner_user_id')->whereNotNull('ou.accepted_at')->whereNull('ou.revoked_at'))
   ->latest()->get();
  return response()->json(['data'=>$items->map(fn(CasePartnerAssignment $a)=>[
   'id'=>$a->id,'case_id'=>$a->mediation_case_id,'reference'=>$a->mediationCase->reference,
   'title'=>$a->mediationCase->title,'case_status'=>$a->mediationCase->status,
   'organization'=>$a->organization->name,'status'=>$a->status,'access_level'=>$a->access_level,'accepted_at'=>$a->accepted_at
  ])->values()]);
 }
 public function accept(Request $request,CasePartnerAssignment $assignment):JsonResponse {
  abort_unless($assignment->partner_user_id===$request->user()->id,404);
  DB::transaction(function()use($request,$assignment):void {
   $locked=CasePartnerAssignment::query()->lockForUpdate()->findOrFail($assignment->id);
   abort_if($locked->revoked_at||$locked->status!=='pending',409,'This partner assignment is no longer pending.');
   $member=DB::table('organization_user')->where('organization_id',$locked->organization_id)->where('user_id',$request->user()->id)->whereNotNull('accepted_at')->whereNull('revoked_at')->exists();
   $orgActive=DB::table('organizations')->where('id',$locked->organization_id)->where('status','active')->exists();
   abort_unless($member&&$orgActive,403);
   $locked->forceFill(['status'=>'accepted','accepted_at'=>now()])->save();
   AdminAuditLog::query()->create([
    'user_id'=>$request->user()->id,'action'=>'partner.case_assignment.accepted','subject_type'=>'MediationCase','subject_id'=>$locked->mediation_case_id,
    'after_payload'=>['assignment_id'=>$locked->id,'organization_id'=>$locked->organization_id],
    'ip_address'=>$request->ip(),'user_agent'=>substr((string)$request->userAgent(),0,500),'created_at'=>now()
   ]);
  });
  return response()->json(['message'=>'Partner assignment accepted.']);
 }
 public function show(Request $request,MediationCase $case):JsonResponse {
  $assignment=$this->activeAssignment($request,$case);
  $documents=$assignment->access_level==='shared_documents'?$case->documents()->where('visibility','partner_shared')->where('scan_status','clean')->latest()->get(['id','original_filename','document_type','size_bytes','created_at']):collect();
  return response()->json(['data'=>['id'=>$case->id,'reference'=>$case->reference,'title'=>$case->title,'status'=>$case->status,'documents'=>$documents]]);
 }
 public function downloadDocument(Request $request,MediationCase $case,int $document):StreamedResponse {
  $assignment=$this->activeAssignment($request,$case);abort_unless($assignment->access_level==='shared_documents',404);
  $file=$case->documents()->whereKey($document)->where('visibility','partner_shared')->where('scan_status','clean')->firstOrFail();
  abort_unless(Storage::disk('local')->exists($file->storage_path),404);
  AdminAuditLog::query()->create([
   'user_id'=>$request->user()->id,'action'=>'partner.case_document.downloaded','subject_type'=>'MediationCase','subject_id'=>$case->id,
   'after_payload'=>['assignment_id'=>$assignment->id,'document_id'=>$file->id,'sha256'=>$file->sha256,'access_level'=>$assignment->access_level],
   'ip_address'=>$request->ip(),'user_agent'=>substr((string)$request->userAgent(),0,500),'created_at'=>now()
  ]);
  return Storage::disk('local')->download($file->storage_path,$file->original_filename,['X-Content-Type-Options'=>'nosniff','Cache-Control'=>'private, no-store']);
 }
 private function activeAssignment(Request $request,MediationCase $case):CasePartnerAssignment {
  return CasePartnerAssignment::query()->where('mediation_case_id',$case->id)->where('partner_user_id',$request->user()->id)->where('status','accepted')->whereNull('revoked_at')->whereHas('organization',fn($q)=>$q->where('status','active'))
   ->whereExists(fn($q)=>$q->selectRaw('1')->from('organization_user as ou')->whereColumn('ou.organization_id','case_partner_assignments.organization_id')->whereColumn('ou.user_id','case_partner_assignments.partner_user_id')->whereNotNull('ou.accepted_at')->whereNull('ou.revoked_at'))
   ->firstOrFail();
 }
}
