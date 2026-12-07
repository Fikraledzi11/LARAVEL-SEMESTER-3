<nav class="navbar navbar-expand-lg bg-body-tertiary border-bottom">
    <div class="container">
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav">
            <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="mainNav">
            <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                <li class="nav-item">
                    <a class="nav-link {{ request()->routeIs('dashboard') ? 'active fw-semibold' : '' }}" href="{{ route('dashboard') }}">Dashboard</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link {{ request()->is('lowongan*') ? 'active fw-semibold' : '' }}" href="{{ route('lowongan.index') }}">Lowongan</a>
                </li>
                @if(auth()->user()->role === 'admin')
                    <li class="nav-item">
                        <a class="nav-link {{ request()->is('lowongan/create') ? 'active fw-semibold' : '' }}" href="{{ route('lowongan.create') }}">+ Tambah Lowongan</a>
                    </li>
                @endif
                <li class="nav-item">
                    <a class="nav-link {{ request()->is('lamaran*') ? 'active fw-semibold' : '' }}" href="{{ route('lamaran.index') }}">Lamaran</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link {{ request()->routeIs('profile') ? 'active fw-semibold' : '' }}" href="{{ route('profile') }}">Profile</a>
                </li>
            </ul>
            <div class="d-flex align-items-center gap-2">
                <span class="badge bg-secondary text-uppercase">{{ auth()->user()->role }}</span>
                <form action="{{ route('logout') }}" method="POST" class="d-inline">
                    @csrf
                    <button type="submit" class="btn btn-sm btn-outline-danger">Logout</button>
                </form>
            </div>
        </div>
    </div>
</nav>
