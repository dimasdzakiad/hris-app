const Auth = (() => {
    const API = '/api';
    const TOKEN_KEY = 'hris_token';
    const USER_KEY = 'hris_user';

    const roleLabel = { admin_hr: 'Admin HR', manager: 'Manager', employee: 'Karyawan' };

    // ---- Penyimpanan token & data pengguna ----
    const token = () => localStorage.getItem(TOKEN_KEY);
    const user = () => JSON.parse(localStorage.getItem(USER_KEY) || 'null');

    function save(tokenValue, userValue) {
        localStorage.setItem(TOKEN_KEY, tokenValue);
        localStorage.setItem(USER_KEY, JSON.stringify(userValue));
    }

    function clear() {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
    }

    const goLogin = () => { location.href = 'login.html'; };

    // ---- Pemanggil API yang otomatis membawa token ----
    async function request(path, options = {}) {
        const headers = {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            ...options.headers,
        };
        if (token()) headers.Authorization = `Bearer ${token()}`;

        const res = await fetch(API + path, { ...options, headers });

        // Token tidak valid/kedaluwarsa: bersihkan dan kembali ke login
        if (res.status === 401 && path !== '/login') {
            clear();
            goLogin();
            throw new Error('Sesi berakhir, silakan masuk lagi.');
        }

        if (res.status === 204) return null;

        const body = await res.json().catch(() => null);

        if (!res.ok) {
            const error = new Error(body?.message ?? `Permintaan gagal (${res.status})`);
            error.status = res.status;
            error.errors = body?.errors ?? null;
            throw error;
        }

        return body;
    }

    // ---- Login & logout ----
    async function login(email, password) {
        const body = await request('/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        save(body.token, body.user);
        return body.user;
    }

    async function logout() {
        try { await request('/logout', { method: 'POST' }); } catch (e) { /* abaikan */ }
        clear();
        goLogin();
    }

    // ---- Menyesuaikan tampilan menurut peran ----
    function applyUi(u) {
        // Sembunyikan elemen yang perannya tidak cocok: data-roles="admin_hr,manager"
        document.querySelectorAll('[data-roles]').forEach((el) => {
            if (el === document.body) return;
            el.hidden = !el.dataset.roles.split(',').includes(u.role);
        });

        const name = document.querySelector('#profile-name');
        const role = document.querySelector('#profile-role');
        const avatar = document.querySelector('#profile-avatar');
        if (name) name.textContent = u.name;
        if (role) role.textContent = roleLabel[u.role] ?? u.role;
        if (avatar) {
            avatar.textContent = u.name.split(' ').filter(Boolean).slice(0, 2)
                .map((w) => w[0].toUpperCase()).join('');
        }
    }

    // ---- Dijalankan di setiap halaman non-publik ----
    async function init() {
        if (!token()) { goLogin(); return null; }

        let me;
        try {
            const res = await request('/me');
            me = res.user;
            localStorage.setItem(USER_KEY, JSON.stringify(me));
        } catch (e) {
            return null; // request() sudah mengarahkan ke login
        }

        // Halaman khusus peran tertentu: <body data-roles="admin_hr,manager">
        const allowed = document.body.dataset.roles;
        if (allowed && !allowed.split(',').includes(me.role)) {
            location.href = 'dashboard.html';
            return null;
        }

        applyUi(me);
        document.querySelector('#btn-logout')?.addEventListener('click', logout);
        return me;
    }

    const isPublic = document.body.hasAttribute('data-public');
    const ready = isPublic ? Promise.resolve(null) : init();

    return { token, user, login, logout, request, ready };
})();