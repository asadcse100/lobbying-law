<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('mediation_application_documents')
            ->where('slot', 'application_form')
            ->update([
                'title' => 'Mediation Application Form for One Party',
                'title_bn' => 'এক পক্ষের জন্য মধ্যস্থতার আবেদন ফরম',
            ]);

        DB::table('mediation_application_documents')
            ->where('slot', 'mediation_guidelines')
            ->update([
                'title' => 'Mediation Application Form for Multi Party',
                'title_bn' => 'একাধিক পক্ষের জন্য মধ্যস্থতার আবেদন ফরম',
            ]);
    }

    public function down(): void
    {
        DB::table('mediation_application_documents')
            ->where('slot', 'application_form')
            ->update([
                'title' => 'Mediation Application Form',
                'title_bn' => 'মধ্যস্থতার আবেদন ফরম',
            ]);

        DB::table('mediation_application_documents')
            ->where('slot', 'mediation_guidelines')
            ->update([
                'title' => 'Mediation Guidelines',
                'title_bn' => 'মধ্যস্থতা নির্দেশিকা',
            ]);
    }
};
