@extends('layouts.main')
@section('title', 'Profile - JobFinder')

@section('content')
<div class="card shadow-sm col-md-6">
    <div class="card-header fw-bold">Profil Pengguna</div>
    <div class="card-body">
        <p><strong>Nama:</strong> {{ $user->name }}</p>
        <p><strong>Email:</strong> {{ $user->email }}</p>
        <p class="mb-0"><strong>Role:</strong> <span class="badge bg-primary text-uppercase">{{ $user->role }}</span></p>
    </div>
</div>
@endsection
