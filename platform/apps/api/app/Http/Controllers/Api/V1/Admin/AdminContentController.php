<?php
namespace App\Http\Controllers\Api\V1\Admin;
use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use App\Models\ContentEntry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
class AdminContentController extends Controller {
 public function index(Request $request):JsonResponse {
  $filters=$request->validate(['type'=>['nullable',Rule::in(['page','insight','faq','announcement'])],'locale'=>['nullable',Rule::in(['en','bn'])],'search'=>['nullable','string','max:120']]);
  $entries=ContentEntry::query()
   ->when($filters['type']??null,fn($q,$v)=>$q->where('content_type',$v))
   ->when($filters['locale']??null,fn($q,$v)=>$q->where('locale',$v))
   ->when($filters['search']??null,fn($q,$v)=>$q->where(fn($n)=>$n->where('title','like','%'.$v.'%')->orWhere('slug','like','%'.$v.'%')))
   ->latest()->paginate(20);
  return response()->json(['data'=>$entries]);
 }
 public function store(Request $request):JsonResponse {
  $data=$this->validated($request);$data['slug']=Str::slug($data['slug']?:$data['title']);
  $data['created_by']=$request->user()->id;$data['updated_by']=$request->user()->id;
  $data['published_at']=$data['status']==='published'?now():null;
  $entry=ContentEntry::query()->create($data);
  $this->audit($request,$entry,'content_entry.created',[],['content_type'=>$entry->content_type,'locale'=>$entry->locale,'slug'=>$entry->slug,'status'=>$entry->status]);
  return response()->json(['data'=>$entry],201);
 }
 public function update(Request $request,ContentEntry $entry):JsonResponse {
  $data=$this->validated($request);$data['slug']=Str::slug($data['slug']?:$data['title']);
  $data['updated_by']=$request->user()->id;$data['published_at']=$data['status']==='published'?($entry->published_at??now()):null;
  $before=['title'=>$entry->title,'status'=>$entry->status,'slug'=>$entry->slug];$entry->update($data);
  $this->audit($request,$entry,'content_entry.updated',$before,['title'=>$entry->title,'status'=>$entry->status,'slug'=>$entry->slug]);
  return response()->json(['data'=>$entry->fresh()]);
 }
 public function destroy(Request $request,ContentEntry $entry):JsonResponse {
  $before=['title'=>$entry->title,'content_type'=>$entry->content_type,'status'=>$entry->status];
  $this->audit($request,$entry,'content_entry.deleted',$before,[]);$entry->delete();
  return response()->json(['message'=>'Content entry deleted.']);
 }
 private function validated(Request $request):array {
  return $request->validate([
   'content_type'=>['required',Rule::in(['page','insight','faq','announcement'])],
   'locale'=>['required',Rule::in(['en','bn'])],
   'slug'=>['nullable','string','max:160'],'title'=>['required','string','min:2','max:220'],
   'excerpt'=>['nullable','string','max:500'],'body'=>['nullable','string','max:50000'],
   'status'=>['required',Rule::in(['draft','published','archived'])],
   'seo_title'=>['nullable','string','max:220'],'seo_description'=>['nullable','string','max:320'],
   'metadata'=>['nullable','array']
  ]);
 }
 private function audit(Request $request,ContentEntry $entry,string $action,array $before,array $after):void {
  AdminAuditLog::query()->create([
   'user_id'=>$request->user()->id,'action'=>$action,'subject_type'=>'ContentEntry','subject_id'=>$entry->id,
   'before_payload'=>$before?:null,'after_payload'=>$after?:null,'ip_address'=>$request->ip(),
   'user_agent'=>substr((string)$request->userAgent(),0,500),'created_at'=>now()
  ]);
 }
}
