<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Production users are created explicitly with the platform:create-admin command.
        // Never seed default administrator credentials into an environment.
    }
}
