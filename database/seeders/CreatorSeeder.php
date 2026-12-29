<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::firstOrNew([
            'email' => 'creator@example.com',
        ]);

        $user->name = 'Creator FlipPlay';
        $user->password = 'Creator12345';
        $user->role = 'creator';

        $user->save();
    }
}