<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@jobfinder.test'],
            [
                'name' => 'Admin Disnaker',
                'password' => Hash::make('password123'),
                'role' => 'admin',
            ]
        );

        User::updateOrCreate(
            ['email' => 'pelamar@jobfinder.test'],
            [
                'name' => 'Budi Pelamar',
                'password' => Hash::make('password123'),
                'role' => 'pelamar',
            ]
        );
    }
}
