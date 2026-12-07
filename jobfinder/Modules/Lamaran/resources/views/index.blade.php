@extends('layouts.main')
@section('title', 'Lamaran - JobFinder')

@section('content')
<div class="d-flex justify-content-between align-items-center mb-3">
    <h2 class="h4 mb-0">Data Lamaran Pekerjaan</h2>
    @if(auth()->user()->role === 'pelamar')
        <button id="btnTambahLamaran" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#lamaranModal">
            + Kirim Lamaran
        </button>
    @endif
</div>

<div id="ajaxAlert"></div>

<div id="loadingSpinner" class="text-center my-3 d-none">
    <div class="spinner-border text-primary" role="status"></div>
    <div class="small text-muted mt-1">Memproses data...</div>
</div>

<div class="card shadow-sm">
    <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
            <thead>
                <tr>
                    @if(auth()->user()->role === 'admin')
                        <th>Pelamar</th>
                    @endif
                    <th>Lowongan</th>
                    <th>Deskripsi</th>
                    <th>CV</th>
                    <th width="160">Aksi</th>
                </tr>
            </thead>
            <tbody id="lamaranTableBody"></tbody>
        </table>
    </div>
</div>

<div class="modal fade" id="lamaranModal" tabindex="-1">
    <div class="modal-dialog">
        <form id="lamaranForm" enctype="multipart/form-data" class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="modalTitle">Kirim Lamaran</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <input type="hidden" id="lamaranId">
                <div class="mb-3">
                    <label class="form-label">Pilih Lowongan</label>
                    <select name="lowongan_id" id="lowongan_id" class="form-select">
                        <option value="">-- Pilih Lowongan --</option>
                        @foreach($lowongans as $l)
                            <option value="{{ $l->id }}">{{ $l->posisi }} - {{ $l->perusahaan }}</option>
                        @endforeach
                    </select>
                    <div class="invalid-feedback" id="err_lowongan_id"></div>
                </div>
                <div class="mb-3">
                    <label class="form-label">Deskripsi Singkat</label>
                    <textarea name="deskripsi_lamaran" id="deskripsi_lamaran" rows="3" class="form-control"></textarea>
                    <div class="invalid-feedback" id="err_deskripsi_lamaran"></div>
                </div>
                <div class="mb-3">
                    <label class="form-label">Upload CV (PDF/DOC/DOCX, maks. 2 MB)</label>
                    <input type="file" name="cv_file" id="cv_file" class="form-control" accept=".pdf,.doc,.docx">
                    <div class="invalid-feedback" id="err_cv_file"></div>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
                <button type="submit" id="btnSubmit" class="btn btn-primary">Simpan</button>
            </div>
        </form>
    </div>
</div>
@endsection

@push('scripts')
<script>
const isAdmin = @json(auth()->user()->role === 'admin');
const modalEl = document.getElementById('lamaranModal');
const lamaranModal = new bootstrap.Modal(modalEl);

function showAlert(msg, type = 'success') {
    $('#ajaxAlert').html(`<div class="alert alert-${type} alert-dismissible fade show">${msg}<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>`);
}

function clearErrors() {
    $('#lamaranForm .form-control, #lamaranForm .form-select').removeClass('is-invalid');
    $('#lamaranForm .invalid-feedback').text('');
}

function loadLamarans() {
    $('#loadingSpinner').removeClass('d-none');
    $.get("{{ route('lamaran.data') }}", function (res) {
        let rows = '';
        if (!res.data.length) {
            rows = `<tr><td colspan="${isAdmin ? 5 : 4}" class="text-center text-muted">Belum ada data lamaran.</td></tr>`;
        } else {
            res.data.forEach(item => {
                const cvLink = item.cv_file
                    ? `<a href="/storage/${item.cv_file}" target="_blank" class="btn btn-sm btn-outline-primary">Lihat CV</a>`
                    : '-';
                const editBtn = !isAdmin
                    ? `<button class="btn btn-sm btn-warning me-1" onclick="editLamaran(${item.id}, ${item.lowongan_id}, \`${item.deskripsi_lamaran.replace(/`/g, '\\`')}\`)">Edit</button>`
                    : '';
                rows += `<tr>
                    ${isAdmin ? `<td>${item.user?.name ?? '-'}</td>` : ''}
                    <td>${item.lowongan ? `${item.lowongan.posisi} (${item.lowongan.perusahaan})` : '-'}</td>
                    <td>${item.deskripsi_lamaran}</td>
                    <td>${cvLink}</td>
                    <td>
                        ${editBtn}
                        <button class="btn btn-sm btn-danger" onclick="deleteLamaran(${item.id})">Hapus</button>
                    </td>
                </tr>`;
            });
        }
        $('#lamaranTableBody').html(rows);
    }).always(() => $('#loadingSpinner').addClass('d-none'));
}

$('#btnTambahLamaran').on('click', function () {
    clearErrors();
    $('#lamaranForm')[0].reset();
    $('#lamaranId').val('');
    $('#modalTitle').text('Kirim Lamaran');
});

window.editLamaran = function (id, lowonganId, deskripsi) {
    clearErrors();
    $('#lamaranId').val(id);
    $('#lowongan_id').val(lowonganId);
    $('#deskripsi_lamaran').val(deskripsi);
    $('#cv_file').val('');
    $('#modalTitle').text('Edit Lamaran');
    lamaranModal.show();
};

$('#lamaranForm').on('submit', function (e) {
    e.preventDefault();
    clearErrors();
    const id = $('#lamaranId').val();
    const formData = new FormData(this);
    let url = "{{ route('lamaran.store') }}";
    if (id) {
        url = `/lamaran/${id}`;
        formData.append('_method', 'PUT');
    }

    $('#btnSubmit').prop('disabled', true).text('Menyimpan...');
    $.ajax({
        url: url,
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            lamaranModal.hide();
            showAlert(res.message, 'success');
            loadLamarans();
        },
        error: function (xhr) {
            if (xhr.status === 422 && xhr.responseJSON?.errors) {
                $.each(xhr.responseJSON.errors, function (field, messages) {
                    $(`#${field}`).addClass('is-invalid');
                    $(`#err_${field}`).text(messages[0]);
                });
            } else {
                showAlert(xhr.responseJSON?.message || 'Terjadi kesalahan.', 'danger');
            }
        },
        complete: function () {
            $('#btnSubmit').prop('disabled', false).text('Simpan');
        }
    });
});

window.deleteLamaran = function (id) {
    if (!confirm('Yakin hapus lamaran ini?')) return;
    $('#loadingSpinner').removeClass('d-none');
    $.ajax({
        url: `/lamaran/${id}`,
        type: 'DELETE',
        success: function (res) {
            showAlert(res.message, 'success');
            loadLamarans();
        },
        error: function (xhr) {
            showAlert(xhr.responseJSON?.message || 'Gagal menghapus.', 'danger');
        },
        complete: () => $('#loadingSpinner').addClass('d-none')
    });
};

$(document).ready(loadLamarans);
</script>
@endpush
