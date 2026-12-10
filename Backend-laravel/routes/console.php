<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Artikel terjadwal diterbitkan begitu waktunya tiba (php artisan schedule:run).
Schedule::command('posts:publish-scheduled')->everyMinute();
