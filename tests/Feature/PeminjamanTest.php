<?php

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Peminjaman\Models\Peminjaman;

beforeEach(function () {
    Storage::fake('public');
    $this->withoutVite();
    $this->actingAs(User::factory()->create());
});

function dataPeminjaman(array $overrides = []): array
{
    return [
        'nama_peminjam' => 'Budi Santoso',
        'judul_buku' => 'Pemrograman Web',
        'tanggal_pinjam' => '2026-12-17',
        'tanggal_kembali' => '2026-12-24',
        'status' => 'Dipinjam',
        ...$overrides,
    ];
}

test('index renders the react page of the module', function () {
    $this->get('/peminjaman')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Peminjaman::index', false));
});

test('data endpoint returns registrations as json', function () {
    Peminjaman::query()->create(dataPeminjaman([
        'berkas' => null,
        'nama_berkas' => null,
    ]));

    $this->getJson('/peminjaman/data')
        ->assertOk()
        ->assertJsonCount(1);
});

test('store returns 422 when the form is empty', function () {
    $this->postJson('/peminjaman', [])
        ->assertStatus(422)
        ->assertJsonValidationErrors([
            'nama_peminjam',
            'judul_buku',
            'tanggal_pinjam',
            'tanggal_kembali',
            'status',
            'berkas',
        ]);
});

test('store saves data and uploaded file', function () {
    $this->postJson('/peminjaman', dataPeminjaman([
        'berkas' => UploadedFile::fake()->create('bukti.png', 100, 'image/png'),
    ]))->assertOk()->assertJson(['success' => 'Data peminjaman berhasil disimpan.']);

    $peminjaman = Peminjaman::first();
    expect($peminjaman->nama_berkas)->toBe('bukti.png');
    Storage::disk('public')->assertExists($peminjaman->berkas);
});

test('zip file is rejected', function () {
    $this->postJson('/peminjaman', dataPeminjaman([
        'berkas' => UploadedFile::fake()->create('bukti.zip', 100),
    ]))->assertStatus(422)->assertJsonValidationErrors('berkas');
});

test('update replaces old file and destroy deletes it', function () {
    $this->postJson('/peminjaman', dataPeminjaman([
        'berkas' => UploadedFile::fake()->create('lama.png', 100, 'image/png'),
    ]));

    $peminjaman = Peminjaman::first();
    $oldPath = $peminjaman->berkas;

    $this->postJson("/peminjaman/{$peminjaman->id}", dataPeminjaman([
        '_method' => 'PUT',
        'status' => 'Dikembalikan',
        'berkas' => UploadedFile::fake()->create('baru.pdf', 100, 'application/pdf'),
    ]))->assertOk();

    Storage::disk('public')->assertMissing($oldPath);
    expect($peminjaman->fresh()->status)->toBe('Dikembalikan');

    $this->deleteJson("/peminjaman/{$peminjaman->id}")->assertOk();
    $this->assertDatabaseMissing('peminjamans', ['id' => $peminjaman->id]);
});
