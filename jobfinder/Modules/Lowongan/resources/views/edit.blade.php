@extends('layouts.main')
@section('title', 'Edit Lowongan - JobFinder')

@section('content')
<div class="card shadow-sm col-md-8">
    <div class="card-header fw-bold">Edit Lowongan</div>
    <div class="card-body">
        <form method="POST" action="{{ route('lowongan.update', $lowongan->id) }}">
            @csrf
            @method('PUT')
            <div class="mb-3">
                <label class="form-label">Posisi</label>
                <input type="text" name="posisi" value="{{ old('posisi', $lowongan->posisi) }}" class="form-control @error('posisi') is-invalid @enderror">
                @error('posisi') <div class="invalid-feedback">{{ $message }}</div> @enderror
            </div>
            <div class="mb-3">
                <label class="form-label">Perusahaan</label>
                <input type="text" name="perusahaan" value="{{ old('perusahaan', $lowongan->perusahaan) }}" class="form-control @error('perusahaan') is-invalid @enderror">
                @error('perusahaan') <div class="invalid-feedback">{{ $message }}</div> @enderror
            </div>
            <div class="mb-3">
                <label class="form-label">Lokasi Kerja</label>
                <input type="text" name="lokasi_kerja" value="{{ old('lokasi_kerja', $lowongan->lokasi_kerja) }}" class="form-control @error('lokasi_kerja') is-invalid @enderror">
                @error('lokasi_kerja') <div class="invalid-feedback">{{ $message }}</div> @enderror
            </div>
            <div class="mb-3">
                <label class="form-label">Gaji (Opsional)</label>
                <input type="number" name="gaji" value="{{ old('gaji', $lowongan->gaji) }}" class="form-control @error('gaji') is-invalid @enderror">
                @error('gaji') <div class="invalid-feedback">{{ $message }}</div> @enderror
            </div>
            <div class="mb-3">
                <label class="form-label">Deskripsi</label>
                <textarea name="deskripsi" rows="3" class="form-control @error('deskripsi') is-invalid @enderror">{{ old('deskripsi', $lowongan->deskripsi) }}</textarea>
                @error('deskripsi') <div class="invalid-feedback">{{ $message }}</div> @enderror
            </div>
            <button class="btn btn-primary" type="submit">Update</button>
            <a href="{{ route('lowongan.index') }}" class="btn btn-secondary">Kembali</a>
        </form>
    </div>
</div>
@endsection
