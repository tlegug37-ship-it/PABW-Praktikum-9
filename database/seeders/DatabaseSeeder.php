<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Modules\Buku\Database\Seeders\BukuDatabaseSeeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::factory()->admin()->create([
            'name' => 'Petugas Perpustakaan',
            'email' => 'admin@sipustaka.test',
            'password' => 'password',
        ]);

        User::factory()->create([
            'name' => 'Anggota Perpustakaan',
            'email' => 'user@sipustaka.test',
            'password' => 'password',
        ]);

        $this->call(BukuDatabaseSeeder::class);
    }
}
