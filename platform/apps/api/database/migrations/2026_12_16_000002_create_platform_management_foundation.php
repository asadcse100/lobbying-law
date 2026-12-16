<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
 public function up(): void {
  Schema::create('roles', function(Blueprint $t): void {
   $t->id(); $t->string('code',60)->unique(); $t->string('name',120);
   $t->string('category',24)->default('staff')->index(); $t->text('description')->nullable();
   $t->boolean('is_system')->default(true); $t->timestamps();
  });
  Schema::create('permissions', function(Blueprint $t): void {
   $t->id(); $t->string('code',100)->unique(); $t->string('module',60)->index();
   $t->string('name',140); $t->text('description')->nullable(); $t->timestamps();
  });
  Schema::create('permission_role', function(Blueprint $t): void {
   $t->foreignId('role_id')->constrained()->cascadeOnDelete();
   $t->foreignId('permission_id')->constrained()->cascadeOnDelete();
   $t->primary(['role_id','permission_id']);
  });
  $roles=[
   ['super_admin','Super Administrator','staff','Full system control.'],
   ['admin','Administrator','staff','Operational administration.'],
   ['intake_officer','Intake Officer','staff','Public enquiries and ADR intake.'],
   ['case_manager','Case Manager','staff','Case and hearing administration.'],
   ['compliance_officer','Compliance Officer','staff','Compliance review and audit.'],
   ['content_manager','Content Manager','staff','Public website content management.'],
   ['user_manager','User Manager','staff','User and constrained role administration.'],
   ['partner_manager','Partner Manager','staff','Partner organisation administration.'],
   ['finance_manager','Finance Manager','staff','Fee quotation and finance operations.'],
   ['mediator_coordinator','Mediator Coordinator','staff','Mediator panel and appointments.'],
   ['client','Client','external','Client workspace access.'],
   ['partner_user','Partner User','external','Assigned partner collaboration access.'],
   ['mediator','Mediator','external','Case-specific mediator access.'],
   ['bank_representative','Bank Representative','external','Case-specific bank access.'],
   ['finance_company_representative','Finance Company Representative','external','Finance company case access.'],
   ['borrower','Borrower','external','Borrower case access.'],
   ['authorised_representative','Authorised Representative','external','Case-specific representative access.'],
   ['public','Public','external','No authenticated administration access.']
  ];
  foreach($roles as [$code,$name,$category,$description]) {
   DB::table('roles')->insertOrIgnore(['code'=>$code,'name'=>$name,'category'=>$category,'description'=>$description,'is_system'=>true,'created_at'=>now(),'updated_at'=>now()]);
  }
  foreach(DB::table('users')->distinct()->pluck('role')->filter()->unique() as $legacy) {
   DB::table('roles')->insertOrIgnore(['code'=>(string)$legacy,'name'=>ucwords(str_replace('_',' ',(string)$legacy)),'category'=>in_array($legacy,['super_admin','admin','intake_officer','case_manager','compliance_officer'],true)?'staff':'external','description'=>'Legacy role retained during RBAC migration.','is_system'=>true,'created_at'=>now(),'updated_at'=>now()]);
  }
  $permissions=[
   ['dashboard.view','dashboard','View dashboard'],
   ['intake.view','intake','View intake queues'],['intake.manage','intake','Manage intake records'],
   ['cases.view','cases','View cases'],['cases.manage','cases','Manage cases'],['cases.documents.manage','cases','Manage case documents'],
   ['clients.view','clients','View client directory'],['clients.manage','clients','Manage client accounts'],
   ['partners.view','partners','View partner directory'],['partners.manage','partners','Manage partners and assignments'],
   ['cms.pages.manage','cms','Manage website pages'],['cms.content.manage','cms','Manage insights and FAQs'],
   ['cms.navigation.manage','cms','Manage website navigation'],['cms.media.manage','cms','Manage media library'],['cms.seo.manage','cms','Manage SEO metadata'],
   ['users.view','users','View users'],['users.manage','users','Create and update users'],
   ['roles.view','users','View role definitions'],['roles.assign','users','Assign permitted roles'],['roles.manage','users','Manage role permissions'],
   ['settings.general.manage','settings','Manage general site settings'],['settings.security.manage','settings','Manage security settings'],
   ['settings.integrations.manage','settings','Manage integration settings'],['audit.view','security','View audit logs'],
   ['calendar.view','calendar','View calendar'],['calendar.manage','calendar','Manage calendar'],
   ['finance.view','finance','View finance records'],['finance.manage','finance','Manage fee quotations'],
   ['mediators.manage','mediators','Manage mediator panel']
  ];
  foreach($permissions as [$code,$module,$name]) DB::table('permissions')->insertOrIgnore(['code'=>$code,'module'=>$module,'name'=>$name,'created_at'=>now(),'updated_at'=>now()]);
  $all=array_column($permissions,0);
  $matrix=[
   'super_admin'=>$all,
   'admin'=>array_values(array_diff($all,['roles.manage','settings.security.manage'])),
   'intake_officer'=>['dashboard.view','intake.view','intake.manage','clients.view'],
   'case_manager'=>['dashboard.view','cases.view','cases.manage','cases.documents.manage','clients.view','partners.view','partners.manage','calendar.view','calendar.manage','mediators.manage'],
   'compliance_officer'=>['dashboard.view','cases.view','cases.documents.manage','clients.view','partners.view','audit.view'],
   'content_manager'=>['dashboard.view','cms.pages.manage','cms.content.manage','cms.navigation.manage','cms.media.manage','cms.seo.manage'],
   'user_manager'=>['dashboard.view','users.view','users.manage','roles.view','roles.assign'],
   'partner_manager'=>['dashboard.view','cases.view','partners.view','partners.manage','clients.view'],
   'finance_manager'=>['dashboard.view','finance.view','finance.manage'],
   'mediator_coordinator'=>['dashboard.view','cases.view','mediators.manage','calendar.view','calendar.manage']
  ];
  foreach($matrix as $roleCode=>$codes) {
   $roleId=DB::table('roles')->where('code',$roleCode)->value('id');
   foreach($codes as $permissionCode) DB::table('permission_role')->insertOrIgnore(['role_id'=>$roleId,'permission_id'=>DB::table('permissions')->where('code',$permissionCode)->value('id')]);
  }
  Schema::create('site_settings',function(Blueprint $t):void{
   $t->id();$t->string('setting_key',120)->unique();$t->string('group',40)->index();
   $t->json('value')->nullable();$t->boolean('is_public')->default(false);$t->timestamps();
  });
  $settings=[
   ['site.name','general','Lobbying and The Law',true],
   ['site.tagline','general','Legal intelligence. Strategic influence.',true],
   ['site.default_locale','general','en',true],
   ['site.enabled_locales','general',['en','bn'],true],
   ['company.address','contact','Level-02, 60, Kazi Nazrul Islam Avenue, Tejgaon, Dhaka – 1215, Bangladesh',true],
   ['company.email','contact','info@lobbyingandlaw.com',true],
   ['company.phone','contact','+880 9699 800 155',true],
   ['brand.logo_url','branding','/images/logo.png',true],
   ['brand.primary_colour','branding','#17324A',true],
   ['brand.accent_colour','branding','#B38A4C',true],
   ['seo.default_title','seo','Lobbying and The Law | Bangladesh',true],
   ['seo.default_description','seo','Legal intelligence, strategic advocacy and alternative dispute resolution in Bangladesh.',true],
   ['notifications.enquiry_email','notifications','info@lobbyingandlaw.com',false]
  ];
  foreach($settings as [$key,$group,$value,$public]) DB::table('site_settings')->insertOrIgnore(['setting_key'=>$key,'group'=>$group,'value'=>json_encode($value,JSON_THROW_ON_ERROR),'is_public'=>$public,'created_at'=>now(),'updated_at'=>now()]);
  Schema::create('content_entries',function(Blueprint $t):void{
   $t->id();$t->string('content_type',24)->index();$t->string('locale',5)->default('en')->index();
   $t->string('slug',160);$t->string('title',220);$t->string('excerpt',500)->nullable();$t->longText('body')->nullable();
   $t->string('status',20)->default('draft')->index();$t->string('seo_title',220)->nullable();$t->string('seo_description',320)->nullable();
   $t->json('metadata')->nullable();$t->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
   $t->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();$t->timestamp('published_at')->nullable();
   $t->timestamps();$t->unique(['content_type','locale','slug']);
  });
  Schema::create('client_documents',function(Blueprint $t):void{
   $t->id();$t->foreignId('owner_user_id')->constrained('users')->cascadeOnDelete();
   $t->foreignId('organization_id')->nullable()->constrained()->nullOnDelete();
   $t->foreignId('uploaded_by')->constrained('users')->restrictOnDelete();
   $t->string('category',40)->index();$t->string('title',190);$t->string('original_filename',190);
   $t->string('storage_path',500)->unique();$t->string('mime_type',120);$t->unsignedBigInteger('size_bytes');$t->char('sha256',64);
   $t->string('access_scope',20)->default('owner')->index();$t->string('scan_status',24)->default('pending')->index();
   $t->timestamp('scanned_at')->nullable();$t->timestamp('archived_at')->nullable();$t->timestamps();
   $t->index(['owner_user_id','category','archived_at']);$t->index(['organization_id','access_scope','archived_at']);
  });
  Schema::create('case_partner_assignments',function(Blueprint $t):void{
   $t->id();$t->foreignId('mediation_case_id')->constrained()->cascadeOnDelete();
   $t->foreignId('organization_id')->constrained()->cascadeOnDelete();$t->foreignId('partner_user_id')->constrained('users')->cascadeOnDelete();
   $t->foreignId('assigned_by')->constrained('users')->restrictOnDelete();$t->string('access_level',24)->default('shared_documents');
   $t->string('status',24)->default('pending')->index();$t->timestamp('accepted_at')->nullable();$t->timestamp('revoked_at')->nullable();
   $t->timestamps();$t->unique(['mediation_case_id','partner_user_id'],'case_partner_case_user_unique');$t->index(['partner_user_id','status','revoked_at']);
  });
 }
 public function down():void{
  Schema::dropIfExists('case_partner_assignments');Schema::dropIfExists('client_documents');
  Schema::dropIfExists('content_entries');Schema::dropIfExists('site_settings');
  Schema::dropIfExists('permission_role');Schema::dropIfExists('permissions');Schema::dropIfExists('roles');
 }
};
