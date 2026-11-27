// ===== 1. DATA PALSU (nanti diganti data dari API) =====
const employees = [
    { id: 1, name: 'Budi Santoso', email: 'budi@nusantara.com', department: 'IT', position: 'Backend Developer', status: 'Aktif', joinDate: '2023-02-15' },
    { id: 2, name: 'Siti Aminah', email: 'siti@nusantara.com', department: 'HR', position: 'HR Manager', status: 'Aktif', joinDate: '2021-07-01' },
    { id: 3, name: 'Rizky Pratama', email: 'rizky@nusantara.com', department: 'IT', position: 'Frontend Developer', status: 'Cuti', joinDate: '2024-01-10' },
    { id: 4, name: 'Dewi Lestari', email: 'dewi@nusantara.com', department: 'Keuangan', position: 'Akuntan', status: 'Aktif', joinDate: '2022-05-20' },
    { id: 5, name: 'Andi Wijaya', email: 'andi@nusantara.com', department: 'Operasional', position: 'Supervisor', status: 'Aktif', joinDate: '2020-11-03' },
    { id: 6, name: 'Rina Marlina', email: 'rina@nusantara.com', department: 'Keuangan', position: 'Staf Keuangan', status: 'Nonaktif', joinDate: '2019-09-12' },
    { id: 7, name: 'Fajar Nugroho', email: 'fajar@nusantara.com', department: 'IT', position: 'DevOps Engineer', status: 'Aktif', joinDate: '2023-08-28' },
    { id: 8, name: 'Maya Anggraini', email: 'maya@nusantara.com', department: 'Operasional', position: 'Staf Gudang', status: 'Aktif', joinDate: '2024-03-04' },
];

let nextId = 9;

// Menyimpan pilihan filter yang sedang aktif
const state = { q: '', department: '', status: '' };

// Kelas warna untuk tiap status
const statusClass = { Aktif: 'success', Cuti: 'warning', Nonaktif: 'danger' };

// ===== 2. FUNGSI BANTU =====

// Ambil elemen HTML berdasarkan id
const $ = (selector) => document.querySelector(selector);

// "Budi Santoso" -> "BS"
function initials(name) {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join('');
}

// "2023-02-15" -> "15 Feb 2023"
function formatDate(iso) {
    if (!iso) return '-';
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(new Date(iso));
}

// 1 -> "EMP-0001"
function makeNip(id) {
    return 'EMP-' + String(id).padStart(4, '0');
}

// Mengubah karakter berbahaya menjadi aman sebelum dimasukkan ke HTML
function escapeHtml(text = '') {
    return String(text).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
}

// ===== 3. FILTER & TAMPILKAN TABEL =====

function getFiltered() {
    const q = state.q.toLowerCase();

    return employees.filter((e) => {
        const matchSearch =
            e.name.toLowerCase().includes(q) ||
            e.email.toLowerCase().includes(q) ||
            e.position.toLowerCase().includes(q);
        const matchDepartment = !state.department || e.department === state.department;
        const matchStatus = !state.status || e.status === state.status;

        return matchSearch && matchDepartment && matchStatus;
    });
}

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
            <td>${makeNip(e.id)}</td>
            <td>${escapeHtml(e.department)}</td>
            <td>${escapeHtml(e.position)}</td>
            <td>${formatDate(e.joinDate)}</td>
            <td><span class="badge ${statusClass[e.status] ?? ''}">${escapeHtml(e.status)}</span></td>
            <td>
                <button class="btn-icon" data-action="edit" data-id="${e.id}" title="Ubah">✏️</button>
                <button class="btn-icon" data-action="delete" data-id="${e.id}" title="Hapus">🗑️</button>
            </td>
        </tr>`;
}

function render() {
    const list = getFiltered();

    $('#employee-body').innerHTML = list.map(rowTemplate).join('');
    $('#result-count').textContent = `${list.length} dari ${employees.length} karyawan`;
    $('#empty-state').hidden = list.length > 0;
}

// ===== 4. PENCARIAN & FILTER =====

// Pencarian: tunggu 250 ms setelah berhenti mengetik
let searchTimer;
$('#search').addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
        state.q = e.target.value.trim();
        render();
    }, 250);
});

$('#filter-department').addEventListener('change', (e) => {
    state.department = e.target.value;
    render();
});

$('#filter-status').addEventListener('change', (e) => {
    state.status = e.target.value;
    render();
});

// ===== 5. MODAL & FORM =====

const modal = $('#modal');
const form = $('#employee-form');

function openModal(employee = null) {
    form.reset();
    $('#form-error').hidden = true;

    if (employee) {
        // Mode UBAH: isi form dengan data lama
        $('#modal-title').textContent = 'Ubah Karyawan';
        $('#emp-id').value = employee.id;
        $('#emp-name').value = employee.name;
        $('#emp-email').value = employee.email;
        $('#emp-department').value = employee.department;
        $('#emp-status').value = employee.status;
        $('#emp-position').value = employee.position;
        $('#emp-join').value = employee.joinDate;
    } else {
        // Mode TAMBAH: form kosong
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

form.addEventListener('submit', (e) => {
    e.preventDefault(); // cegah halaman memuat ulang

    const id = $('#emp-id').value;
    const data = {
        name: $('#emp-name').value.trim(),
        email: $('#emp-email').value.trim(),
        department: $('#emp-department').value,
        status: $('#emp-status').value,
        position: $('#emp-position').value.trim(),
        joinDate: $('#emp-join').value,
    };

    // Validasi
    if (!data.name) return showError('Nama wajib diisi.');
    if (!/^\S+@\S+\.\S+$/.test(data.email)) return showError('Format email tidak valid.');
    if (!data.department) return showError('Pilih departemen.');
    if (!data.position) return showError('Jabatan wajib diisi.');
    if (!data.joinDate) return showError('Tanggal bergabung wajib diisi.');

    const duplicate = employees.some(
        (emp) => emp.email.toLowerCase() === data.email.toLowerCase() && String(emp.id) !== id
    );
    if (duplicate) return showError('Email sudah dipakai karyawan lain.');

    if (id) {
        // UBAH
        const target = employees.find((emp) => String(emp.id) === id);
        Object.assign(target, data);
    } else {
        // TAMBAH
        employees.unshift({ id: nextId++, ...data });
    }

    closeModal();
    render();
});

$('#btn-add').addEventListener('click', () => openModal());
$('#modal-close').addEventListener('click', closeModal);
$('#modal-cancel').addEventListener('click', closeModal);

// Klik area gelap di luar kotak = tutup
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

// Tekan Esc = tutup
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
});

// ===== 6. TOMBOL UBAH & HAPUS =====

// Satu pendengar untuk SEMUA tombol di tabel (event delegation)
$('#employee-body').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;

    const id = Number(btn.dataset.id);
    const employee = employees.find((emp) => emp.id === id);
    if (!employee) return;

    if (btn.dataset.action === 'edit') {
        openModal(employee);
    }

    if (btn.dataset.action === 'delete') {
        if (confirm(`Hapus karyawan "${employee.name}"?`)) {
            employees.splice(employees.indexOf(employee), 1);
            render();
        }
    }
});

// ===== 7. MULAI =====
render();

