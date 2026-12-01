// ===== 1. KEADAAN =====
const $ = (selector) => document.querySelector(selector);
const request = (path, options) => Auth.request(path, options);

const TZ = 'Asia/Jakarta';
const state = { month: '', employee_id: '', page: 1 };

let records = [];
let pagination = null;
let today = null;          // catatan absensi hari ini (atau null)
let workStart = '09:00';
let clockOffset = 0;       // selisih jam server dan jam browser (milidetik)
let showEmployee = false;  // kolom nama hanya untuk Admin HR / Manager

const statusClass = { Hadir: 'success', Terlambat: 'warning' };

// ===== 2. FUNGSI BANTU =====
const timeFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
});
const longDateFmt = new Intl.DateTimeFormat('id-ID', {
    timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});
const rowDateFmt = new Intl.DateTimeFormat('id-ID', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
});

const formatDate = (iso) => rowDateFmt.format(new Date(iso + 'T00:00:00'));

function formatDuration(minutes) {
    if (minutes == null) return '—';
    return `${Math.floor(minutes / 60)}j ${minutes % 60}m`;
}

function initials(name) {
    return name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

function escapeHtml(text = '') {
    return String(text).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
}

// ===== 3. KARTU CLOCK IN / OUT =====
function tick() {
    const now = new Date(Date.now() + clockOffset);
    $('#clock-time').textContent = timeFmt.format(now);
    $('#clock-date').textContent = longDateFmt.format(now);
}

async function loadToday() {
    const res = await request('/attendance/today');
    clockOffset = new Date(res.server_time).getTime() - Date.now();
    workStart = res.work_start;
    today = res.attendance;
    renderClockCard();
}

function renderClockCard() {
    const btn = $('#btn-clock');
    const status = $('#clock-status');

    $('#box-in').textContent = today?.clock_in ?? '--:--';
    $('#box-out').textContent = today?.clock_out ?? '--:--';

    if (!today) {
        btn.className = 'btn-clock';
        btn.disabled = false;
        btn.innerHTML = `${UI.icon('clock', 18)} Clock In`;
        status.textContent = `Jam masuk ${workStart}. Anda belum clock in hari ini.`;
    } else if (!today.clock_out) {
        btn.className = 'btn-clock out';
        btn.disabled = false;
        btn.innerHTML = `${UI.icon('clock', 18)} Clock Out`;
        status.textContent = today.status === 'Terlambat'
            ? 'Anda terlambat hari ini.'
            : 'Anda hadir tepat waktu. Jangan lupa clock out.';
    } else {
        btn.className = 'btn-clock';
        btn.disabled = true;
        btn.innerHTML = 'Selesai hari ini';
        status.textContent = `Durasi kerja hari ini: ${formatDuration(today.work_minutes)}`;
    }
}

$('#btn-clock').addEventListener('click', async () => {
    const btn = $('#btn-clock');
    btn.disabled = true; // cegah klik ganda selagi menunggu server

    const action = today ? 'clock-out' : 'clock-in';

    try {
        const res = await request(`/attendance/${action}`, { method: 'POST' });
        today = res.data;
        UI.toast(
            action === 'clock-in'
                ? `Clock in berhasil pukul ${today.clock_in}.`
                : `Clock out berhasil pukul ${today.clock_out}.`,
            'success'
        );
        state.page = 1;
        await loadRecords();
    } catch (err) {
        UI.toast(err.message, 'error');
        await loadToday().catch(() => {}); // sinkronkan ulang dengan server
    } finally {
        renderClockCard();
    }
});

// ===== 4. REKAP BULANAN =====
function buildMonthOptions() {
    const select = $('#filter-month');
    const now = new Date();
    const labelFmt = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' });

    for (let i = 0; i < 12; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        select.insertAdjacentHTML('beforeend', `<option value="${value}">${labelFmt.format(d)}</option>`);
    }
    state.month = select.value;
}

async function loadRecords() {
    $('#result-count').textContent = 'Memuat data...';

    const params = new URLSearchParams({ month: state.month, page: state.page });
    if (state.employee_id) params.set('employee_id', state.employee_id);

    try {
        const result = await request(`/attendance?${params}`);
        records = result.data;
        pagination = result.meta;
        renderSummary(result.summary);
        renderTable();
    } catch (err) {
        console.error(err);
        $('#attendance-body').innerHTML = '';
        $('#result-count').textContent = 'Gagal memuat data.';
    }
}

function renderSummary(s) {
    $('#sum-total').textContent = s.total;
    $('#sum-late').textContent = s.late;
    $('#sum-avg').textContent = s.total ? formatDuration(s.avg_minutes) : '—';
}

function rowTemplate(a) {
    const person = showEmployee ? `
        <td>
            <div class="person">
                <span class="avatar sm">${initials(a.employee.name)}</span>
                <div>
                    <strong>${escapeHtml(a.employee.name)}</strong>
                    <small>${escapeHtml(a.employee.department ?? '-')}</small>
                </div>
            </div>
        </td>` : '';

    return `
        <tr>
            <td>${formatDate(a.date)}</td>
            ${person}
            <td>${a.clock_in}</td>
            <td>${a.clock_out ?? '<span class="muted">—</span>'}</td>
            <td>${formatDuration(a.work_minutes)}</td>
            <td><span class="badge ${statusClass[a.status] ?? ''}">${escapeHtml(a.status)}</span></td>
        </tr>`;
}

function renderTable() {
    $('#attendance-body').innerHTML = records.map(rowTemplate).join('');
    $('#empty-state').hidden = records.length > 0;

    const { current_page, last_page, from, to, total } = pagination;
    $('#result-count').textContent = total ? `Menampilkan ${from}–${to} dari ${total} catatan` : '0 catatan';
    $('#page-info').textContent = `Halaman ${current_page} dari ${last_page}`;
    $('#btn-prev').disabled = current_page <= 1;
    $('#btn-next').disabled = current_page >= last_page;
}

// ===== 5. FILTER & HALAMAN =====
$('#filter-month').addEventListener('change', (e) => {
    state.month = e.target.value;
    state.page = 1;
    loadRecords();
});

$('#filter-employee').addEventListener('change', (e) => {
    state.employee_id = e.target.value;
    state.page = 1;
    loadRecords();
});

$('#btn-prev').addEventListener('click', () => { state.page--; loadRecords(); });
$('#btn-next').addEventListener('click', () => { state.page++; loadRecords(); });

// ===== 6. MULAI =====
(async function init() {
    const me = await Auth.ready;
    if (!me) return;

    showEmployee = ['admin_hr', 'manager'].includes(me.role);
    $('#page-sub').textContent = showEmployee
        ? 'Pantau kehadiran seluruh karyawan'
        : 'Catatan kehadiran Anda';

    buildMonthOptions();

    // Kartu clock in/out hanya untuk akun yang terhubung ke data karyawan
    if (me.employee) {
        $('#clock-card').hidden = false;
        try { await loadToday(); } catch (err) { console.error(err); }
        tick();
        setInterval(tick, 1000);
    }

    if (showEmployee) {
        try {
            const options = await request('/employee-options');
            $('#filter-employee').insertAdjacentHTML('beforeend', options
                .map((e) => `<option value="${e.id}">${escapeHtml(e.name)}</option>`)
                .join(''));
        } catch (err) {
            console.error(err);
        }
    }

    await loadRecords();
})();