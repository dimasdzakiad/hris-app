const UI = (() => {
    // ===== 1. IKON SVG (gaya Lucide) =====
    const ICONS = {
        dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
        users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
        clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
        calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
        wallet: '<path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4"/><path d="M4 6v12c0 1.1.9 2 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
        megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
        report: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
        check: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
        search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
        bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
        menu: '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/>',
        logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
        moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    };

    const icon = (name, size = 20) =>
        `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] ?? ''}</svg>`;

    // ===== 2. DAFTAR MENU (ubah di sini untuk menambah halaman) =====
    const MENU = [
        { label: 'Menu Utama', items: [
            { key: 'dashboard',  text: 'Dashboard',        icon: 'dashboard', href: 'dashboard.html' },
            { key: 'employees',  text: 'Karyawan',         icon: 'users',     href: 'employees.html', roles: ['admin_hr', 'manager'] },
            { key: 'attendance', text: 'Absensi',          icon: 'clock',     href: 'attendance.html' },
            { key: 'leave',      text: 'Cuti &amp; Izin',  icon: 'calendar',  soon: true },
        ]},
        { label: 'Lainnya', items: [
            { key: 'payroll',       text: 'Penggajian', icon: 'wallet',    roles: ['admin_hr'], soon: true },
            { key: 'announcements', text: 'Pengumuman', icon: 'megaphone', soon: true },
            { key: 'reports',       text: 'Laporan',    icon: 'report',    roles: ['admin_hr', 'manager'], soon: true },
        ]},
    ];

    const roleLabel = { admin_hr: 'Admin HR', manager: 'Manager', employee: 'Karyawan' };

    const escapeHtml = (text = '') =>
        String(text).replace(/[&<>"']/g, (c) => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
        }[c]));

    function savedUser() {
        try { return JSON.parse(localStorage.getItem('hris_user') || 'null'); }
        catch { return null; }
    }

    // ===== 3. MEMBANGUN SIDEBAR + TOPBAR =====
    function buildShell() {
        const body = document.body;
        const content = document.querySelector('main.content');
        if (body.hasAttribute('data-public') || !content) return;

        const user = savedUser();
        const role = user?.role;
        const page = body.dataset.page;
        const name = user?.name ?? '';
        const initials = name.split(' ').filter(Boolean).slice(0, 2)
            .map((w) => w[0].toUpperCase()).join('') || '--';

        // Menu disaring menurut peran pengguna
        const nav = MENU.map((group) => {
            const items = group.items.filter((i) => !i.roles || i.roles.includes(role));
            if (!items.length) return '';
            const links = items.map((i) => `
                <a href="${i.soon ? '#' : i.href}"
                   class="nav-link ${i.key === page ? 'active' : ''} ${i.soon ? 'disabled' : ''}">
                    ${icon(i.icon, 19)}<span>${i.text}</span>${i.soon ? '<em class="soon">Segera</em>' : ''}
                </a>`).join('');
            return `<p class="nav-label">${group.label}</p>${links}`;
        }).join('');

        const aside = document.createElement('aside');
        aside.className = 'sidebar';
        aside.innerHTML = `
            <div class="brand">
                <div class="brand-mark">H</div>
                <div>HRIS <span>Nusantara</span></div>
            </div>
            <nav>${nav}</nav>`;

        // Kotak cari hanya muncul jika halaman memintanya: <body data-search="...">
        const search = body.dataset.search
            ? `<label class="search-box">${icon('search', 18)}
                   <input type="search" id="search" placeholder="${escapeHtml(body.dataset.search)}">
               </label>`
            : '';

        const header = document.createElement('header');
        header.className = 'topbar';
        header.innerHTML = `
            <button class="menu-toggle" id="menu-toggle" aria-label="Buka menu">${icon('menu', 22)}</button>
            ${search}
            <div class="topbar-right">
                <button class="icon-btn" id="theme-toggle" aria-label="Ganti tema"></button>
                <button class="icon-btn notif" aria-label="Notifikasi">${icon('bell', 18)}<i class="dot"></i></button>
                <div class="profile">
                    <span class="avatar" id="profile-avatar">${initials}</span>
                    <div>
                        <strong id="profile-name">${escapeHtml(name) || 'Memuat...'}</strong>
                        <small id="profile-role">${roleLabel[role] ?? ''}</small>
                    </div>
                </div>
                <button class="icon-btn" id="btn-logout" aria-label="Keluar" title="Keluar">${icon('logout', 18)}</button>
            </div>`;

        const wrapper = document.createElement('div');
        wrapper.className = 'main-wrapper';
        wrapper.append(header, content); // isi halaman dipindah ke dalam wrapper

        body.prepend(aside, wrapper);
    }

    // ===== 4. IKON DI ISI HALAMAN: <div data-icon="users"> =====
    function renderIcons() {
        document.querySelectorAll('[data-icon]').forEach((el) => {
            el.innerHTML = icon(el.dataset.icon, Number(el.dataset.size) || 24);
        });
    }

    // ===== 5. TEMA TERANG / GELAP =====
    function setupTheme() {
        const btn = document.querySelector('#theme-toggle');
        if (!btn) return;

        const paint = () => {
            const dark = document.documentElement.dataset.theme === 'dark';
            btn.innerHTML = icon(dark ? 'sun' : 'moon', 18);
            btn.title = dark ? 'Mode terang' : 'Mode gelap';
        };

        btn.addEventListener('click', () => {
            const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
            document.documentElement.dataset.theme = next;
            localStorage.setItem('hris_theme', next);
            paint();
        });
        paint();
    }

    // ===== 6. TOAST (notifikasi kecil) =====
    function toast(message, type = 'info') {
        let stack = document.querySelector('.toast-stack');
        if (!stack) {
            stack = document.createElement('div');
            stack.className = 'toast-stack';
            stack.setAttribute('aria-live', 'polite');
            document.body.append(stack);
        }
        const el = document.createElement('div');
        el.className = `toast ${type}`;
        el.textContent = message; // textContent: aman dari XSS
        stack.append(el);
        setTimeout(() => el.remove(), 3500);
    }

    // ===== 7. JALANKAN =====
    buildShell();
    renderIcons();
    setupTheme();
    document.querySelector('#menu-toggle')?.addEventListener('click', () => {
        document.body.classList.toggle('sidebar-open'); // dipakai di tahap responsif
    });

    return { icon, toast };
})();