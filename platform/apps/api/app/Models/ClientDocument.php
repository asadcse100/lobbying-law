<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class ClientDocument extends Model {
 protected $fillable=['owner_user_id','organization_id','uploaded_by','category','title','original_filename','storage_path','mime_type','size_bytes','sha256','access_scope','scan_status','scanned_at','archived_at'];
 protected function casts():array{return ['size_bytes'=>'integer','scanned_at'=>'immutable_datetime','archived_at'=>'immutable_datetime'];}
 public function owner():BelongsTo{return $this->belongsTo(User::class,'owner_user_id');}
 public function organization():BelongsTo{return $this->belongsTo(Organization::class);}
 public function uploader():BelongsTo{return $this->belongsTo(User::class,'uploaded_by');}
}
