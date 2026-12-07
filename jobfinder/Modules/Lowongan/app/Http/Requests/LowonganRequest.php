<?php

namespace Modules\Lowongan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;

class LowonganRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Auth::check() && Auth::user()->role === 'admin';
    }

    public function rules(): array
    {
        return [
            'posisi' => ['required', 'string', 'max:255'],
            'perusahaan' => ['required', 'string', 'max:255'],
            'lokasi_kerja' => ['required', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string'],
            'gaji' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
