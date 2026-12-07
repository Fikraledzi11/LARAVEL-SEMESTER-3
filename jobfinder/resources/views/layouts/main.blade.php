<!DOCTYPE html>
<html lang="id" data-bs-theme="light">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'JobFinder – Portal Lowongan Kerja Kabupaten Bandung')</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <style>
        body { min-height: 100vh; display: flex; flex-direction: column; }
        main { flex: 1; }
    </style>
</head>
<body>
    <header class="bg-primary text-white py-3 shadow-sm">
        <div class="container d-flex flex-wrap justify-content-between align-items-center gap-2">
            <h1 class="h5 mb-0 fw-bold">JobFinder – Portal Lowongan Kerja Kabupaten Bandung</h1>
            <button id="themeToggle" class="btn btn-sm btn-outline-light" type="button">
                Mode Gelap
            </button>
        </div>
    </header>

    @auth
        @include('partials.navbar')
    @endauth

    <main class="container my-4">
        @if(session('success'))
            <div class="alert alert-success alert-dismissible fade show" role="alert">
                {{ session('success') }}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        @endif

        @yield('content')
    </main>

    <footer class="bg-body-tertiary border-top py-3 mt-auto">
        <div class="container text-center text-muted small">
            © 2025 JobFinder Bandung
        </div>
    </footer>

    <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        $.ajaxSetup({
            headers: { 'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content') }
        });

        const htmlEl = document.documentElement;
        const themeBtn = document.getElementById('themeToggle');
        const savedTheme = localStorage.getItem('jobfinder_theme') || 'light';
        htmlEl.setAttribute('data-bs-theme', savedTheme);
        themeBtn.textContent = savedTheme === 'dark' ? 'Mode Terang' : 'Mode Gelap';

        themeBtn.addEventListener('click', () => {
            const next = htmlEl.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
            htmlEl.setAttribute('data-bs-theme', next);
            localStorage.setItem('jobfinder_theme', next);
            themeBtn.textContent = next === 'dark' ? 'Mode Terang' : 'Mode Gelap';
        });
    </script>
    @stack('scripts')
</body>
</html>
