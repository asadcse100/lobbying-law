<?php

use Illuminate\Support\Facades\Artisan;

Artisan::command('platform:about', function (): void {
    $this->info(config('app.name').' API is ready.');
})->purpose('Display the platform API name.');
