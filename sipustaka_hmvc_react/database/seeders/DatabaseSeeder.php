<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::factory()->admin()->create([
            'name' => 'Petugas Perpustakaan',
            'email' => 'admin@sipustaka.com',
            'password' => 'password',
        ]);

        User::factory()->create([
            'name' => 'Anggota Mahasiswa',
            'email' => 'user@sipustaka.com',
            'password' => 'password',
        ]);
    }
}
