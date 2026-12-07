<?php

namespace Modules\Lamaran\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Modules\Lowongan\Models\Lowongan;

class Lamaran extends Model
{
    protected $fillable = [
        'user_id',
        'lowongan_id',
        'deskripsi_lamaran',
        'cv_file',
        'nama_cv',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function lowongan()
    {
        return $this->belongsTo(Lowongan::class, 'lowongan_id');
    }
}
