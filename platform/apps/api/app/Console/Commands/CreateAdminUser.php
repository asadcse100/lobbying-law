<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

class CreateAdminUser extends Command
{
    protected $signature = 'llca:create-admin';

    protected $description = 'Create an LLCA super administrator account.';

    public function handle(): int
    {
        $name = trim((string) $this->ask('Administrator name'));

        if ($name === '') {
            $this->error('A name is required.');
            return self::INVALID;
        }

        $email = Str::lower(trim((string) $this->ask('Administrator email')));

        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('A valid email address is required.');
            return self::INVALID;
        }

        if (User::query()->where('email', $email)->exists()) {
            $this->error('An account with this email already exists.');
            return self::INVALID;
        }

        $password = (string) $this->secret('Set a strong password (minimum 14 characters)');

        if (mb_strlen($password) < 14) {
            $this->error('The password must contain at least 14 characters.');
            return self::INVALID;
        }

        $confirmation = (string) $this->secret('Confirm password');

        if (! hash_equals($password, $confirmation)) {
            $this->error('The password confirmation did not match.');
            return self::INVALID;
        }

        $user = User::query()->create([
            'name' => $name,
            'email' => $email,
            'password' => $password,
            'role' => 'super_admin',
            'is_active' => true,
        ]);

        $this->newLine();
        $this->info('Super administrator created: '.$user->email);
        $this->warn('Sign in and complete Fortify two-factor enrolment before using the admin dashboard.');

        return self::SUCCESS;
    }
}
