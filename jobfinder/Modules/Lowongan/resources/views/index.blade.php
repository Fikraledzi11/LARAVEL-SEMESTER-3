@extends('layouts.main')
@section('title', 'Daftar Lowongan - JobFinder')

@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
    <h2 class="h4 mb-0">Daftar Lowongan Kerja</h2>
    @if(auth()->user()->role === 'admin')
        <a href="{{ route('lowongan.create') }}" class="btn btn-primary">+ Tambah Lowongan</a>
    @endif
</div>

<form method="GET" action="{{ route('lowongan.index') }}" class="row g-2 mb-3">
    <div class="col-md-5">
        <input type="text" name="search" value="{{ $search }}" class="form-control" placeholder="Cari posisi, perusahaan, atau lokasi...">
    </div>
    <div class="col-auto">
        <button class="btn btn-outline-secondary" type="submit">Cari</button>
        @if($search)
            <a href="{{ route('lowongan.index') }}" class="btn btn-outline-danger">Reset</a>
        @endif
    </div>
</form>

<div class="card shadow-sm">
    <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
            <thead>
                <tr>
                    <th>Posisi</th>
                    <th>Perusahaan</th>
                    <th>Lokasi</th>
                    <th>Gaji</th>
                    <th>Deskripsi</th>
                    @if(auth()->user()->role === 'admin')
                        <th width="160">Aksi</th>
                    @endif
                </tr>
            </thead>
            <tbody>
                @forelse($lowongans as $item)
                    <tr>
                        <td class="fw-semibold">{{ $item->posisi }}</td>
                        <td>{{ $item->perusahaan }}</td>
                        <td>{{ $item->lokasi_kerja }}</td>
                        <td>{{ $item->gaji ? 'Rp ' . number_format($item->gaji, 0, ',', '.') : '-' }}</td>
                        <td>{{ \Illuminate\Support\Str::limit($item->deskripsi, 60) }}</td>
                        @if(auth()->user()->role === 'admin')
                            <td>
                                <a href="{{ route('lowongan.edit', $item->id) }}" class="btn btn-sm btn-warning">Edit</a>
                                <form action="{{ route('lowongan.destroy', $item->id) }}" method="POST" class="d-inline" onsubmit="return confirm('Yakin hapus lowongan ini?')">
                                    @csrf
                                    @method('DELETE')
                                    <button class="btn btn-sm btn-danger" type="submit">Hapus</button>
                                </form>
                            </td>
                        @endif
                    </tr>
                @empty
                    <tr>
                        <td colspan="{{ auth()->user()->role === 'admin' ? 6 : 5 }}" class="text-center text-muted">Data lowongan tidak ditemukan.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>

<div class="mt-3">
    {{ $lowongans->links('pagination::bootstrap-5') }}
</div>
@endsection
