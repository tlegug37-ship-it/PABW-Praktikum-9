<?php

namespace Modules\Buku\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\Buku\Models\Buku;

class BukuDatabaseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $books = [
            ['judul' => 'Pemrograman Web', 'penulis' => 'Rosa A. S.', 'penerbit' => 'Informatika', 'tahun_terbit' => 2024, 'stok' => 8],
            ['judul' => 'Database Sistem', 'penulis' => 'Ragil H.', 'penerbit' => 'Andi', 'tahun_terbit' => 2023, 'stok' => 5],
            ['judul' => 'Algoritma dan Struktur Data', 'penulis' => 'Nugroho', 'penerbit' => 'Erlangga', 'tahun_terbit' => 2022, 'stok' => 6],
            ['judul' => 'Jaringan Komputer', 'penulis' => 'Suryanto', 'penerbit' => 'Andi', 'tahun_terbit' => 2024, 'stok' => 4],
            ['judul' => 'Rekayasa Perangkat Lunak', 'penulis' => 'Pressman', 'penerbit' => 'McGraw Hill', 'tahun_terbit' => 2021, 'stok' => 3],
        ];

        foreach ($books as $book) {
            Buku::query()->firstOrCreate(['judul' => $book['judul']], $book);
        }
    }
}
