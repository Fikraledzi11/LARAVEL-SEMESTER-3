@extends('layouts.main')
@section('title', 'Dashboard - JobFinder')

@section('content')
<h2 class="h4 mb-3">Dashboard {{ ucfirst(auth()->user()->role) }}</h2>

@if(auth()->user()->role === 'admin')
    <div class="row g-3">
        <div class="col-md-6">
            <div class="card border-primary shadow-sm">
                <div class="card-body">
                    <h5 class="card-title text-muted">Total Lowongan</h5>
                    <p class="display-6 fw-bold mb-0">{{ $totalLowongan }}</p>
                </div>
            </div>
        </div>
        <div class="col-md-6">
            <div class="card border-success shadow-sm">
                <div class="card-body">
                    <h5 class="card-title text-muted">Total Lamaran Masuk</h5>
                    <p class="display-6 fw-bold mb-0">{{ $totalLamaran }}</p>
                </div>
            </div>
        </div>
    </div>
@else
    <div class="card shadow-sm">
        <div class="card-header fw-bold">Daftar Lamaran Saya</div>
        <div class="card-body table-responsive">
            <table class="table table-bordered align-middle mb-0">
                <thead>
                    <tr>
                        <th>Posisi</th>
                        <th>Perusahaan</th>
                        <th>Deskripsi Lamaran</th>
                        <th>CV</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($lamarans as $lamaran)
                        <tr>
                            <td>{{ $lamaran->lowongan->posisi ?? '-' }}</td>
                            <td>{{ $lamaran->lowongan->perusahaan ?? '-' }}</td>
                            <td>{{ $lamaran->deskripsi_lamaran }}</td>
                            <td>
                                @if($lamaran->cv_file)
                                    <a href="{{ asset('storage/' . $lamaran->cv_file) }}" target="_blank" class="btn btn-sm btn-outline-primary">Lihat CV</a>
                                @else
                                    -
                                @endif
                            </td>
                        </tr>
                    @empty
                        <tr><td colspan="4" class="text-center text-muted">Belum ada lamaran.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
@endif
@endsection
