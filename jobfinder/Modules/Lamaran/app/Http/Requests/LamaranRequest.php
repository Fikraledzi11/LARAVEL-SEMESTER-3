<?php

namespace Modules\Lamaran\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;

class LamaranRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Auth::check();
    }

    public function rules(): array
    {
        $cvRule = $this->isMethod('post') ? 'required' : 'nullable';

        return [
            'lowongan_id' => ['required', 'exists:lowongans,id'],
            'deskripsi_lamaran' => ['required', 'string'],
            'cv_file' => [$cvRule, 'file', 'mimes:pdf,doc,docx', 'max:2048'],
        ];
    }
}
