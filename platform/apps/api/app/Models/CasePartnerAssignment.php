<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class CasePartnerAssignment extends Model {
 protected $fillable=['mediation_case_id','organization_id','partner_user_id','assigned_by','access_level','status','accepted_at','revoked_at'];
 protected function casts():array{return ['accepted_at'=>'immutable_datetime','revoked_at'=>'immutable_datetime'];}
 public function mediationCase():BelongsTo{return $this->belongsTo(MediationCase::class);}
 public function organization():BelongsTo{return $this->belongsTo(Organization::class);}
 public function partner():BelongsTo{return $this->belongsTo(User::class,'partner_user_id');}
}
