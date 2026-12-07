<?php

namespace Modules\Lamaran\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Modules\Lamaran\Http\Requests\LamaranRequest;
use Modules\Lamaran\Models\Lamaran;
use Modules\Lowongan\Models\Lowongan;

class LamaranController extends Controller
{
    public function index()
    {
        $lowongans = Lowongan::orderBy('posisi')->get();
        return view('lamaran::index', compact('lowongans'));
    }

    public function listJson()
    {
        $user = Auth::user();
        $query = Lamaran::with(['lowongan', 'user'])->latest();

        if ($user->role !== 'admin') {
            $query->where('user_id', $user->id);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function store(LamaranRequest $request)
    {
        if (Auth::user()->role !== 'pelamar') {
            abort(403, 'Hanya pelamar yang dapat mengirim lamaran.');
        }

        $data = $request->validated();
        $file = $request->file('cv_file');
        $path = $file->store('cv', 'public');

        $lamaran = Lamaran::create([
            'user_id' => Auth::id(),
            'lowongan_id' => $data['lowongan_id'],
            'deskripsi_lamaran' => $data['deskripsi_lamaran'],
            'cv_file' => $path,
            'nama_cv' => $file->getClientOriginalName(),
        ]);

        return response()->json([
            'message' => 'Lamaran berhasil dikirim.',
            'data' => $lamaran->load(['lowongan', 'user']),
        ], 201);
    }

    public function update(LamaranRequest $request, Lamaran $lamaran)
    {
        if (Auth::id() !== $lamaran->user_id) {
            abort(403, 'Anda tidak berhak mengubah lamaran ini.');
        }

        $data = $request->validated();
        if ($request->hasFile('cv_file')) {
            if ($lamaran->cv_file) {
                Storage::disk('public')->delete($lamaran->cv_file);
            }
            $file = $request->file('cv_file');
            $lamaran->cv_file = $file->store('cv', 'public');
            $lamaran->nama_cv = $file->getClientOriginalName();
        }

        $lamaran->lowongan_id = $data['lowongan_id'];
        $lamaran->deskripsi_lamaran = $data['deskripsi_lamaran'];
        $lamaran->save();

        return response()->json([
            'message' => 'Lamaran berhasil diperbarui.',
            'data' => $lamaran->load(['lowongan', 'user']),
        ]);
    }

    public function destroy(Lamaran $lamaran)
    {
        $user = Auth::user();
        if ($user->role !== 'admin' && $user->id !== $lamaran->user_id) {
            abort(403, 'Anda tidak berhak menghapus lamaran ini.');
        }

        if ($lamaran->cv_file) {
            Storage::disk('public')->delete($lamaran->cv_file);
        }
        $lamaran->delete();

        return response()->json(['message' => 'Lamaran berhasil dihapus.']);
    }
}
