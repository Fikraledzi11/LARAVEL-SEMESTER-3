<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'SiPustaka')</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    <style>
        body { background: #f5f6f8; }
        .icon-box { width: 44px; height: 44px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; font-size: 1.25rem; }
        .icon-box.green { background: #e8f6ee; color: #198754; }
        .icon-box.gray { background: #f1f3f5; color: #495057; }
        .icon-box.blue { background: #eef3fe; color: #2563eb; }
    </style>
</head>
<body>
    <nav class="navbar navbar-expand-lg bg-white border-bottom py-2">
        <div class="container">
            <a class="navbar-brand d-flex align-items-center gap-2 fw-semibold" href="{{ route('dashboard') }}">
                <span class="text-bg-primary rounded px-2 py-1"><i class="bi bi-book"></i></span> SiPustaka
            </a>
            <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="mainNavbar">
                <ul class="navbar-nav me-auto ms-lg-4 gap-lg-1">
                    <li class="nav-item">
                        <a class="nav-link {{ request()->routeIs('dashboard') ? 'active fw-bold text-primary' : '' }}" href="{{ route('dashboard') }}">
                            <i class="bi bi-house me-1"></i> Dashboard
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link {{ request()->routeIs('buku.*') ? 'active fw-bold text-primary' : '' }}" href="{{ route('buku.index') }}">
                            <i class="bi bi-journal-album me-1"></i> Katalog Buku
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link {{ request()->routeIs('peminjaman.*') ? 'active fw-bold text-primary' : '' }}" href="{{ route('peminjaman.index') }}">
                            <i class="bi bi-journal-text me-1"></i> Peminjaman
                        </a>
                    </li>

                    @if (auth()->check() && auth()->user()->isAdmin())
                        <li class="nav-item">
                            <a class="nav-link {{ request()->routeIs('admin.users.*') ? 'active fw-bold text-primary' : '' }}" href="{{ route('admin.users.index') }}">
                                <i class="bi bi-people me-1"></i> Kelola User
                            </a>
                        </li>
                    @endif
                </ul>

                @auth
                <div class="dropdown">
                    <button class="btn btn-light dropdown-toggle" type="button" data-bs-toggle="dropdown">
                        <i class="bi bi-person-circle me-1"></i> {{ auth()->user()->name }}
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end">
                        <li class="px-3 py-2 small">
                            <div class="text-muted">{{ auth()->user()->email }}</div>
                            <span class="badge text-bg-primary mt-1">{{ auth()->user()->role->label() ?? 'Role' }}</span>
                        </li>
                        <li><hr class="dropdown-divider"></li>
                        <li>
                            <form method="POST" action="{{ route('logout') }}">
                                @csrf
                                <button type="submit" class="dropdown-item text-danger"><i class="bi bi-box-arrow-right me-2"></i>Logout</button>
                            </form>
                        </li>
                    </ul>
                </div>
                @endauth
            </div>
        </div>
    </nav>

    <main class="container py-4">
        {{-- Tempat pesan sukses/error dari Controller --}}
        @if (session('success'))
            <div class="alert alert-success alert-dismissible fade show"><i class="bi bi-check-circle me-2"></i>{{ session('success') }} <button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>
        @endif
        @if (session('error'))
            <div class="alert alert-danger alert-dismissible fade show"><i class="bi bi-exclamation-triangle me-2"></i>{{ session('error') }} <button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>
        @endif

        @yield('content')
    </main>

    {{-- Modal Konfirmasi Hapus Global (Dipakai oleh semua tombol Hapus) --}}
    <div class="modal fade" id="confirmModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-sm">
            <div class="modal-content">
                <div class="modal-body text-center p-4">
                    <i class="bi bi-exclamation-circle text-danger fs-1"></i>
                    <h6 class="mt-2 mb-1">Hapus data?</h6>
                    <p class="text-muted small mb-0" id="confirmModalMessage"></p>
                </div>
                <div class="modal-footer justify-content-center border-0 pt-0 pb-4">
                    <button type="button" class="btn btn-light" data-bs-dismiss="modal">Batal</button>
                    <button type="button" class="btn btn-danger" id="confirmModalYes">Ya, hapus</button>
                </div>
            </div>
        </div>
    </div>

    <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        // Script untuk memunculkan modal konfirmasi saat tombol hapus ditekan
        window.confirmDelete = function (message) {
            const modalElement = document.getElementById('confirmModal');
            const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
            document.getElementById('confirmModalMessage').textContent = message;
            return new Promise(function (resolve) {
                let confirmed = false;
                document.getElementById('confirmModalYes').onclick = function () {
                    confirmed = true;
                    modal.hide();
                };
                modalElement.addEventListener('hidden.bs.modal', function () {
                    resolve(confirmed);
                }, { once: true });
                modal.show();
            });
        };

        document.addEventListener('DOMContentLoaded', function () {
            document.querySelectorAll('form[data-confirm]').forEach(function (form) {
                form.addEventListener('submit', function (event) {
                    event.preventDefault();
                    confirmDelete(form.dataset.confirm).then(function (confirmed) {
                        if (confirmed) form.submit();
                    });
                });
            });
        });
    </script>
    @stack('scripts')
</body>
</html>
