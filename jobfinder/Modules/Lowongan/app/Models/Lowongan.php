<?php

namespace Modules\Lowongan\Models;

use Illuminate\Database\Eloquent\Model;
use Modules\Lamaran\Models\Lamaran;

class Lowongan extends Model
{
    protected $fillable = [
        'posisi',
        'perusahaan',
        'lokasi_kerja',
        'deskripsi',
        'gaji',
    ];

    public function lamarans()
    {
        return $this->hasMany(Lamaran::class, 'lowongan_id');
    }
}
