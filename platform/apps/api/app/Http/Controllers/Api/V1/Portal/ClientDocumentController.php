<?php
namespace App\Http\Controllers\Api\V1\Portal;
use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use App\Models\ClientDocument;
use App\Services\ClamAvDocumentScanner;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;
class ClientDocumentController extends Controller {
 private const CATEGORIES=['identity','kyc','corporate','contracts','financial','court_regulatory','correspondence','other'];
 public function index(Request $request):JsonResponse {
  $orgIds=$this->activeOrganizationIds((int)$request->user()->id);
  $documents=ClientDocument::query()->whereNull('archived_at')->where('scan_status','clean')
   ->where(function($q)use($request,$orgIds):void{
    $q->where('owner_user_id',$request->user()->id);
    if($orgIds!==[])$q->orWhere(fn($n)=>$n->where('access_scope','organization')->whereIn('organization_id',$orgIds));
   })->latest()->get(['id','organization_id','category','title','original_filename','mime_type','size_bytes','access_scope','created_at']);
  return response()->json(['data'=>$documents]);
 }
 public function upload(Request $request,ClamAvDocumentScanner $scanner):JsonResponse {
  $data=$request->validate([
   'document'=>['required','file','max:20480','mimes:pdf,docx,xlsx,jpg,jpeg,png'],
   'category'=>['required',Rule::in(self::CATEGORIES)],'title'=>['nullable','string','max:190'],
   'access_scope'=>['required',Rule::in(['owner','organization'])],'organization_id'=>['nullable','integer','exists:organizations,id']
  ]);
  if($data['access_scope']==='organization'){
   if(empty($data['organization_id'])||!in_array((int)$data['organization_id'],$this->activeOrganizationIds((int)$request->user()->id),true))
    return response()->json(['message'=>'An active organisation membership is required for shared documents.'],403);
  }else{$data['organization_id']=null;}
  $file=$data['document'];$scan=$scanner->scan($file->getPathname());
  if($scan!=='clean')return response()->json(['message'=>$scan==='infected'?'The file was rejected because malware was detected.':'The security scanner is unavailable. The file was not stored.'],$scan==='infected'?422:503);
  $path='client-documents/'.$request->user()->id.'/'.Str::uuid().'.'.$file->guessExtension();
  $disk=Storage::disk(config('adr.document_disk', 'local'));
  if(!$disk->put($path,file_get_contents($file->getPathname()),['visibility'=>'private'])){
   return response()->json(['message'=>'The secure document store is unavailable. No document record was created.'],503);
  }
  try {
   $document=DB::transaction(function()use($request,$data,$file,$path):ClientDocument {
    $document=ClientDocument::query()->create([
     'owner_user_id'=>$request->user()->id,'organization_id'=>$data['organization_id']??null,'uploaded_by'=>$request->user()->id,
     'category'=>$data['category'],'title'=>$data['title']?:pathinfo($file->getClientOriginalName(),PATHINFO_FILENAME),
     'original_filename'=>Str::limit(basename($file->getClientOriginalName()),190,''),'storage_path'=>$path,
     'mime_type'=>$file->getMimeType()?:'application/octet-stream','size_bytes'=>$file->getSize(),
     'sha256'=>hash_file('sha256',$file->getPathname()),'access_scope'=>$data['access_scope'],'scan_status'=>'clean','scanned_at'=>now()
    ]);
    AdminAuditLog::query()->create([
     'user_id'=>$request->user()->id,'action'=>'client_document.uploaded','subject_type'=>'ClientDocument','subject_id'=>$document->id,
     'after_payload'=>['category'=>$document->category,'access_scope'=>$document->access_scope,'sha256'=>$document->sha256],
     'ip_address'=>$request->ip(),'user_agent'=>substr((string)$request->userAgent(),0,500),'created_at'=>now()
    ]);
    return $document;
   });
  } catch (\Throwable $exception) {
   Storage::disk(config('adr.document_disk', 'local'))->delete($path);
   throw $exception;
  }
  return response()->json(['data'=>['id'=>$document->id,'title'=>$document->title,'filename'=>$document->original_filename,'category'=>$document->category,'size_bytes'=>$document->size_bytes,'created_at'=>$document->created_at]],201);
 }
 public function download(Request $request,ClientDocument $document):StreamedResponse {
  $orgIds=$this->activeOrganizationIds((int)$request->user()->id);
  $owner=$document->owner_user_id===$request->user()->id;
  $orgAccess=$document->access_scope==='organization'&&$document->organization_id!==null&&in_array($document->organization_id,$orgIds,true);
  abort_unless($owner||$orgAccess,404);abort_unless($document->scan_status==='clean'&&$document->archived_at===null,404);
  abort_unless(Storage::disk(config('adr.document_disk', 'local'))->exists($document->storage_path),404);
  AdminAuditLog::query()->create([
   'user_id'=>$request->user()->id,'action'=>'client_document.downloaded','subject_type'=>'ClientDocument','subject_id'=>$document->id,
   'after_payload'=>['access_scope'=>$document->access_scope,'organization_id'=>$document->organization_id,'sha256'=>$document->sha256],
   'ip_address'=>$request->ip(),'user_agent'=>substr((string)$request->userAgent(),0,500),'created_at'=>now()
  ]);
  return Storage::disk(config('adr.document_disk', 'local'))->download($document->storage_path,$document->original_filename,['X-Content-Type-Options'=>'nosniff','Cache-Control'=>'private, no-store']);
 }
 private function activeOrganizationIds(int $userId):array {
  return DB::table('organization_user')->join('organizations','organizations.id','=','organization_user.organization_id')->where('organization_user.user_id',$userId)->where('organizations.status','active')->whereNotNull('organization_user.accepted_at')->whereNull('organization_user.revoked_at')->pluck('organization_user.organization_id')->map(fn($id)=>(int)$id)->all();
 }
}
