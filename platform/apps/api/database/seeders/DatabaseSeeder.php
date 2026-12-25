<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed sample data for local and staging environments.
     */
    public function run(): void
    {
        $this->call([
            OrganogramSampleSeeder::class,
            AdrPanelMemberSampleSeeder::class,
            ResearchPublicationsSeeder::class,
        ]);
    }
}
