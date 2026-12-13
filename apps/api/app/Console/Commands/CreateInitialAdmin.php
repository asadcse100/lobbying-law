<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

class CreateInitialAdmin extends Command
{
    protected $signature = 'platform:create-admin {--name=} {--email=}';

    protected $description = 'Create the first Lobbying and The Law platform administrator.';

    public function handle(): int
    {
        if (User::query()->where('is_staff', true)->exists()) {
            $this->components->error('A staff account already exists. Use the Admin panel to manage staff access.');

            return self::FAILURE;
        }

        $name = trim((string) ($this->option('name') ?: $this->ask('Administrator name')));
        $email = mb_strtolower(trim((string) ($this->option('email') ?: $this->ask('Administrator email'))));
        $password = (string) $this->secret('Create a strong administrator password');

        $validator = Validator::make(
            compact('name', 'email', 'password'),
            [
                'name' => ['required', 'string', 'min:2', 'max:160'],
                'email' => ['required', 'email:rfc', 'max:254', 'unique:users,email'],
                'password' => ['required', 'string', Password::min(14)->mixedCase()->numbers()->symbols()],
            ],
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->components->error($error);
            }

            return self::FAILURE;
        }

        $user = User::query()->create([
            'name' => $name,
            'email' => $email,
            'password' => $password,
            'role' => 'super_admin',
            'is_staff' => true,
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        $this->components->info('Initial administrator created: '.$user->email);
        $this->components->warn('Store the credentials in your approved password manager. Do not reuse this password.');

        return self::SUCCESS;
    }
}
