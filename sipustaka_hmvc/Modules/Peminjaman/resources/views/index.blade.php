@extends('layouts.app')
@section('title', 'Peminjaman Buku')

@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
    <div>
        <h4 class="mb-1">Peminjaman Buku</h4>
        <p class="text-muted mb-0 small">Data dikelola tanpa reload halaman (AJAX).</p>
    </div>
    <button type="button" class="btn btn-primary" id="addBtn">
        <i class="bi bi-plus-lg me-1"></i> Catat Peminjaman
    </button>
</div>

<div id="alert-container"></div>

<div class="card">
    <div class="card-header d-flex flex-wrap justify-content-between align-items-center gap-2 py-3">
        <span class="fw-semibold">
            Daftar Peminjaman <span class="badge text-bg-light border ms-1" id="total-count">0</span>
        </span>
        <div class="input-group" style="max-width: 300px">
            <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
            <input type="search" id="search" class="form-control border-start-0" placeholder="Cari nama atau judul...">
        </div>
    </div>
    <div class="table-responsive">
        <table class="table table-hover" id="peminjaman-table">
            <thead>
                <tr>
                    <th width="5%">No</th>
                    <th>Peminjam</th>
                    <th>Judul Buku</th>
                    <th>Tgl Pinjam</th>
                    <th>Tgl Kembali</th>
                    <th>Status</th>
                    <th>Bukti</th>
                    <th class="text-end">Aksi</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td colspan="8" class="text-center text-muted py-5">
                        <div class="spinner-border spinner-border-sm me-2"></div> Memuat data...
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</div>

<!-- Modal Form -->
<div class="modal fade" id="peminjamanModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="peminjamanModalLabel">Tambah Peminjaman</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form id="peminjamanForm">
                    @csrf
                    <input type="hidden" name="id" id="id">

                    <div class="mb-3">
                        <label class="form-label">Nama Peminjam <span class="text-danger">*</span></label>
                        <input type="text" class="form-control" id="nama_peminjam" name="nama_peminjam" required>
                        <div class="invalid-feedback" id="nama_peminjam-error"></div>
                    </div>

                    <div class="mb-3">
                        <label class="form-label">Judul Buku <span class="text-danger">*</span></label>
                        <input type="text" class="form-control" id="judul_buku" name="judul_buku" required>
                        <div class="invalid-feedback" id="judul_buku-error"></div>
                    </div>

                    <div class="row mb-3">
                        <div class="col-md-6">
                            <label class="form-label">Tgl Pinjam <span class="text-danger">*</span></label>
                            <input type="date" class="form-control" id="tanggal_pinjam" name="tanggal_pinjam" required>
                            <div class="invalid-feedback" id="tanggal_pinjam-error"></div>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Tgl Kembali <span class="text-danger">*</span></label>
                            <input type="date" class="form-control" id="tanggal_kembali" name="tanggal_kembali" required>
                            <div class="invalid-feedback" id="tanggal_kembali-error"></div>
                        </div>
                    </div>

                    <div class="mb-3">
                        <label class="form-label">Status <span class="text-danger">*</span></label>
                        <select class="form-select" id="status" name="status" required>
                            <option value="Dipinjam">Dipinjam</option>
                            <option value="Dikembalikan">Dikembalikan</option>
                        </select>
                        <div class="invalid-feedback" id="status-error"></div>
                    </div>

                    <div class="mb-3">
                        <label class="form-label">Bukti Peminjaman <span class="text-danger" id="bukti_pinjam-required">*</span></label>
                        <div class="small mb-2 d-none" id="bukti-current">
                            Bukti saat ini: <a href="#" target="_blank" id="bukti-current-link"></a>
                        </div>
                        <input type="file" class="form-control" id="bukti_pinjam" name="bukti_pinjam" accept=".jpg,.jpeg,.png,.pdf">
                        <div class="invalid-feedback" id="bukti_pinjam-error"></div>
                        <div class="form-text" id="bukti-help">Maksimal 2 MB (JPG/PNG/PDF).</div>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-light" data-bs-dismiss="modal">Batal</button>
                <button type="button" class="btn btn-primary" id="saveBtn">
                    <span class="spinner-border spinner-border-sm me-1 d-none"></span>
                    <span class="submit-text">Simpan</span>
                </button>
            </div>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
$(document).ready(function () {
    const urls = {
        data: "{{ route('peminjaman.data') }}",
        store: "{{ route('peminjaman.store') }}",
        edit: "{{ route('peminjaman.edit', ':id') }}",
        update: "{{ route('peminjaman.update', ':id') }}",
        destroy: "{{ route('peminjaman.destroy', ':id') }}",
    };
    let records = [];

    $.ajaxSetup({
        headers: {
            'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content'),
            'Accept': 'application/json'
        }
    });

    function escapeHtml(value) {
        return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function fileLink(item) {
        if (!item.bukti_url) return '<span class="text-muted">-</span>';
        const isPdf = (item.nama_bukti || item.bukti_pinjam).toLowerCase().endsWith('.pdf');
        const icon = isPdf ? 'bi-file-earmark-pdf text-danger' : 'bi-file-earmark-image text-primary';
        return `<a href="${escapeHtml(item.bukti_url)}" target="_blank" class="small text-decoration-none"><i class="bi ${icon} me-1"></i>${escapeHtml(item.nama_bukti || 'Lihat bukti')}</a>`;
    }

    function setFileMode(item = null) {
        $('#bukti_pinjam').val('');
        $('#bukti_pinjam-required').toggleClass('d-none', item !== null);
        $('#bukti-current').toggleClass('d-none', !item?.bukti_url);
        $('#bukti-help').text(item ? 'Kosongkan jika tidak ingin mengganti bukti.' : 'Format jpg, png, atau pdf. Maksimal 2 MB.');
        if (item?.bukti_url) {
            $('#bukti-current-link').attr('href', item.bukti_url).text(item.nama_bukti || 'Lihat bukti');
        }
    }

    function showAlert(message, type = 'success') {
        const icon = type === 'success' ? 'bi-check-circle' : 'bi-exclamation-triangle';
        const alert = $(`<div class="alert alert-${type} alert-dismissible fade show d-flex align-items-center gap-2"><i class="bi ${icon}"></i><span>${escapeHtml(message)}</span><button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>`);
        $('#alert-container').html(alert);
        setTimeout(() => bootstrap.Alert.getOrCreateInstance(alert[0]).close(), 4000);
    }

    function clearErrors() {
        $('#peminjamanForm .invalid-feedback').text('');
        $('#peminjamanForm .is-invalid').removeClass('is-invalid');
    }

    function renderTable() {
        const keyword = $('#search').val().trim().toLowerCase();
        const rows = records.filter(item => [item.nama_peminjam, item.judul_buku].some(val => (val || '').toLowerCase().includes(keyword)));
        $('#total-count').text(records.length);

        if (records.length === 0) {
            $('#peminjaman-table tbody').html(`<tr><td colspan="8"><div class="empty-state"><i class="bi bi-inbox"></i><p class="mt-2 mb-0">Belum ada data peminjaman.</p></div></td></tr>`);
            return;
        }

        const html = rows.map((item, index) => `
            <tr>
                <td class="text-muted">${index + 1}</td>
                <td class="fw-medium">${escapeHtml(item.nama_peminjam)}</td>
                <td>${escapeHtml(item.judul_buku)}</td>
                <td>${escapeHtml(item.tanggal_pinjam)}</td>
                <td>${escapeHtml(item.tanggal_kembali)}</td>
                <td><span class="badge text-bg-${item.status === 'Dipinjam' ? 'warning' : 'success'}">${escapeHtml(item.status)}</span></td>
                <td>${fileLink(item)}</td>
                <td class="text-end text-nowrap">
                    <button data-id="${item.id}" class="edit btn btn-sm btn-outline-primary"><i class="bi bi-pencil"></i> Edit</button>
                    <button data-id="${item.id}" data-nama="${escapeHtml(item.judul_buku)}" class="delete btn btn-sm btn-outline-danger"><i class="bi bi-trash"></i> Hapus</button>
                </td>
            </tr>
        `).join('');
        $('#peminjaman-table tbody').html(html || `<tr><td colspan="8" class="text-center">Data tidak ditemukan.</td></tr>`);
    }

    function loadData() {
        $.get(urls.data, data => { records = data; renderTable(); }).fail(() => showAlert('Gagal memuat data.', 'danger'));
    }

    loadData();
    $('#search').on('input', renderTable);
    const peminjamanModal = new bootstrap.Modal(document.getElementById('peminjamanModal'));

    $('#peminjamanModal').on('hidden.bs.modal', function () {
        $('#peminjamanForm').trigger('reset');
        $('#id').val('');
        clearErrors();
        setFileMode();
    });

    $('#addBtn').click(function () {
        $('#peminjamanModalLabel').text('Tambah Peminjaman');
        setFileMode();
        peminjamanModal.show();
    });

    $('#saveBtn').click(function () {
        const btn = $(this);
        const id = $('#id').val();
        btn.prop('disabled', true).find('.submit-text').text('Menyimpan...');
        btn.find('.spinner-border').removeClass('d-none');
        clearErrors();

        const formData = new FormData(document.getElementById('peminjamanForm'));
        if (id) formData.append('_method', 'PUT');

        $.ajax({
            url: id ? urls.update.replace(':id', id) : urls.store,
            type: 'POST',
            data: formData,
            processData: false,
            contentType: false,
            dataType: 'json',
            success: function (response) {
                peminjamanModal.hide();
                loadData();
                showAlert(response.success);
            },
            error: function (xhr) {
                if (xhr.status === 422) {
                    $.each(xhr.responseJSON.errors, function (key, value) {
                        $(`#${key}`).addClass('is-invalid');
                        $(`#${key}-error`).text(value[0]);
                    });
                } else {
                    showAlert('Terjadi kesalahan. Silakan coba lagi.', 'danger');
                }
            },
            complete: function () {
                btn.prop('disabled', false).find('.submit-text').text('Simpan');
                btn.find('.spinner-border').addClass('d-none');
            }
        });
    });

    $(document).on('click', '.edit', function () {
        const id = $(this).data('id');
        $.get(urls.edit.replace(':id', id), function (data) {
            $('#peminjamanModalLabel').text('Edit Peminjaman');
            $('#id').val(data.id);
            $('#nama_peminjam').val(data.nama_peminjam);
            $('#judul_buku').val(data.judul_buku);
            $('#tanggal_pinjam').val(data.tanggal_pinjam);
            $('#tanggal_kembali').val(data.tanggal_kembali);
            $('#status').val(data.status);
            setFileMode(data);
            peminjamanModal.show();
        });
    });

    $(document).on('click', '.delete', function () {
        const id = $(this).data('id');
        const nama = $(this).data('nama');
        confirmDelete(`Data peminjaman buku "${nama}" akan dihapus permanen.`).then(function (confirmed) {
            if (!confirmed) return;
            $.ajax({
                type: 'DELETE',
                url: urls.destroy.replace(':id', id),
                success: function (response) { loadData(); showAlert(response.success); }
            });
        });
    });
});
</script>
@endpush
