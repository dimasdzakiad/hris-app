// ===== 1. PENGATURAN & KEADAAN =====
const API = '/api';

const state = { q: '', department_id: '', status: '', page: 1 };

let employees = [];     // data halaman yang sedang tampil
let pagination = null;  // info halaman dari API

const statusClass = { Aktif: 'success', Cuti: 'warning', Nonaktif: 'danger' };
const $ = (selector) => document.querySelector(selector);

// ===== 2. FUNGSI BANTU =====
function initials(name) {
    return name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

function formatDate(iso) {
    if (!iso) return '-';
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric',
    }).format(new Date(iso + 'T00:00:00'));
}

function escapeHtml(text = '') {
    return String(text).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
}

// ===== 3. PEMANGGIL API =====
async function request(path, options = {}) {
    const res = await fetch(API + path, {
        ...options,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });

    if (res.status === 204) return null; // berhasil, tanpa isi (DELETE)

    const body = await res.json().catch(() => null);

    if (!res.ok) {
        const error = new Error(body?.message ?? `Permintaan gagal (${res.status})`);
        error.status = res.status;
        error.errors = body?.errors ?? null;
        throw error;
    }

    return body;
}

async function loadDepartments() {
    const departments = await request('/departments');
    const options = departments
        .map((d) => `<option value="${d.id}">${escapeHtml(d.name)}</option>`)
        .join('');

    $('#filter-department').insertAdjacentHTML('beforeend', options);
    $('#emp-department').insertAdjacentHTML('beforeend', options);
}

async function loadEmployees() {
    $('#result-count').textContent = 'Memuat data...';

    const params = new URLSearchParams({ page: state.page });
    if (state.q) params.set('q', state.q);
    if (state.department_id) params.set('department_id', state.department_id);
    if (state.status) params.set('status', state.status);

    try {
        const result = await request(`/employees?${params}`);
        employees = result.data;
        pagination = result.meta;
        render();
    } catch (err) {
        console.error(err);
        $('#employee-body').innerHTML = '';
        $('#result-count').textContent = 'Gagal memuat data.';
    }
}

// ===== 4. TAMPILKAN TABEL =====
function rowTemplate(e) {
    return `
        <tr>
            <td>
                <div class="person">
                    <span class="avatar sm">${initials(e.name)}</span>
                    <div>
                        <strong>${escapeHtml(e.name)}</strong>
                        <small>${escapeHtml(e.email)}</small>
                    </div>
                </div>
            </td>
            <td>${escapeHtml(e.nip)}</td>
            <td>${escapeHtml(e.department?.name ?? '-')}</td>
            <td>${escapeHtml(e.position)}</td>
            <td>${formatDate(e.join_date)}</td>
            <td><span class="badge ${statusClass[e.status] ?? ''}">${escapeHtml(e.status)}</span></td>
            <td>
                <button class="btn-icon" data-action="edit" data-id="${e.id}" title="Ubah">✏️</button>
                <button class="btn-icon" data-action="delete" data-id="${e.id}" title="Hapus">🗑️</button>
            </td>
        </tr>`;
}

function render() {
    $('#employee-body').innerHTML = employees.map(rowTemplate).join('');
    $('#empty-state').hidden = employees.length > 0;

    const { current_page, last_page, from, to, total } = pagination;
    $('#result-count').textContent = total
        ? `Menampilkan ${from}–${to} dari ${total} karyawan`
        : '0 karyawan';
    $('#page-info').textContent = `Halaman ${current_page} dari ${last_page}`;
    $('#btn-prev').disabled = current_page <= 1;
    $('#btn-next').disabled = current_page >= last_page;
}

// ===== 5. PENCARIAN, FILTER, HALAMAN =====
let searchTimer;
$('#search').addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
        state.q = e.target.value.trim();
        state.page = 1;
        loadEmployees();
    }, 300);
});

$('#filter-department').addEventListener('change', (e) => {
    state.department_id = e.target.value;
    state.page = 1;
    loadEmployees();
});

$('#filter-status').addEventListener('change', (e) => {
    state.status = e.target.value;
    state.page = 1;
    loadEmployees();
});

$('#btn-prev').addEventListener('click', () => {
    state.page--;
    loadEmployees();
});

$('#btn-next').addEventListener('click', () => {
    state.page++;
    loadEmployees();
});

// ===== 6. MODAL & FORM =====
const modal = $('#modal');
const form = $('#employee-form');

function openModal(employee = null) {
    form.reset();
    $('#form-error').hidden = true;

    if (employee) {
        $('#modal-title').textContent = 'Ubah Karyawan';
        $('#emp-id').value = employee.id;
        $('#emp-name').value = employee.name;
        $('#emp-email').value = employee.email;
        $('#emp-department').value = employee.department?.id ?? '';
        $('#emp-status').value = employee.status;
        $('#emp-position').value = employee.position;
        $('#emp-join').value = employee.join_date;
    } else {
        $('#modal-title').textContent = 'Tambah Karyawan';
        $('#emp-id').value = '';
        $('#emp-join').value = new Date().toISOString().slice(0, 10);
    }

    modal.hidden = false;
    $('#emp-name').focus();
}

function closeModal() {
    modal.hidden = true;
}

function showError(message) {
    const box = $('#form-error');
    box.textContent = message;
    box.hidden = false;
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = $('#emp-id').value;
    const payload = {
        name: $('#emp-name').value.trim(),
        email: $('#emp-email').value.trim(),
        department_id: Number($('#emp-department').value) || null,
        status: $('#emp-status').value,
        position: $('#emp-position').value.trim(),
        join_date: $('#emp-join').value,
    };

    const saveBtn = $('#btn-save');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Menyimpan...';

    try {
        if (id) {
            await request(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        } else {
            await request('/employees', { method: 'POST', body: JSON.stringify(payload) });
            state.page = 1; // karyawan baru tampil di halaman pertama
        }
        closeModal();
        await loadEmployees();
    } catch (err) {
        // Error 422: gabungkan semua pesan validasi dari server
        const message = err.errors
            ? Object.values(err.errors).flat().join(' ')
            : err.message;
        showError(message);
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Simpan';
    }
});

$('#btn-add').addEventListener('click', () => openModal());
$('#modal-close').addEventListener('click', closeModal);
$('#modal-cancel').addEventListener('click', closeModal);

modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
});

// ===== 7. TOMBOL UBAH & HAPUS =====
$('#employee-body').addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;

    const id = Number(btn.dataset.id);
    const employee = employees.find((emp) => emp.id === id);
    if (!employee) return;

    if (btn.dataset.action === 'edit') {
        openModal(employee);
        return;
    }

    if (btn.dataset.action === 'delete') {
        if (!confirm(`Hapus karyawan "${employee.name}"?`)) return;

        try {
            await request(`/employees/${id}`, { method: 'DELETE' });
            // Jika yang dihapus satu-satunya baris di halaman ini, mundur satu halaman
            if (employees.length === 1 && state.page > 1) state.page--;
            await loadEmployees();
        } catch (err) {
            alert('Gagal menghapus: ' + err.message);
        }
    }
});

// ===== 8. MULAI =====
(async function init() {
    try {
        await loadDepartments();
    } catch (err) {
        console.error(err);
    }
    await loadEmployees();
})();