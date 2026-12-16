<?php

use Illuminate\Support\Facades\Artisan;

Artisan::command('about:adr', function (): void {
    $this->comment('Lobbying and The Law ADR API');
})->purpose('Display ADR API information');
