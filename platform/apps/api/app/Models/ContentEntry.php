<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class ContentEntry extends Model {
 protected $fillable=['content_type','locale','slug','title','excerpt','body','status','seo_title','seo_description','metadata','created_by','updated_by','published_at'];
 protected function casts():array{return ['metadata'=>'array','published_at'=>'immutable_datetime'];}
 public function creator():BelongsTo{return $this->belongsTo(User::class,'created_by');}
}
