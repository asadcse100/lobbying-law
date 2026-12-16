<?php
namespace App\Http\Controllers\Api\V1\Admin;
use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
class AdminSettingsController extends Controller {
 public function index():JsonResponse {
  $settings=SiteSetting::query()->orderBy('group')->orderBy('setting_key')->get()->groupBy('group')
   ->map(fn($items)=>$items->mapWithKeys(fn(SiteSetting $item)=>[$item->setting_key=>['value'=>$item->value,'is_public'=>$item->is_public]]));
  return response()->json(['data'=>$settings]);
 }
 public function update(Request $request):JsonResponse {
  $data=$request->validate(['settings'=>['required','array','min:1','max:40'],'settings.*'=>['nullable']]);
  $changed=[];
  DB::transaction(function()use($request,$data,&$changed):void{
   foreach($data['settings'] as $key=>$value){
    $setting=SiteSetting::query()->where('setting_key',$key)->lockForUpdate()->firstOrFail();
    $before=$setting->value;$setting->value=$value;$setting->save();$changed[]=$key;
    AdminAuditLog::query()->create([
     'user_id'=>$request->user()->id,'action'=>'site_setting.updated','subject_type'=>'SiteSetting','subject_id'=>$setting->id,
     'before_payload'=>['key'=>$key,'value'=>$before],'after_payload'=>['key'=>$key,'value'=>$value],
     'ip_address'=>$request->ip(),'user_agent'=>substr((string)$request->userAgent(),0,500),'created_at'=>now()
    ]);
   }
  });
  return response()->json(['message'=>'Settings saved.','data'=>['updated'=>$changed]]);
 }
}
