const form = document.querySelector('#login-form');
const errorBox = document.querySelector('#login-error');
const button = document.querySelector('#btn-login');

// Jika sudah login, langsung ke dashboard
if (Auth.token()) location.href = 'dashboard.html';

// Klik akun demo = isi email dan password otomatis
document.querySelectorAll('.demo-box button').forEach((btn) => {
    btn.addEventListener('click', () => {
        document.querySelector('#email').value = btn.dataset.email;
        document.querySelector('#password').value = 'password';
    });
});

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorBox.hidden = true;

    const email = document.querySelector('#email').value.trim();
    const password = document.querySelector('#password').value;

    if (!email || !password) {
        errorBox.textContent = 'Email dan password wajib diisi.';
        errorBox.hidden = false;
        return;
    }

    button.disabled = true;
    button.textContent = 'Memproses...';

    try {
        await Auth.login(email, password);
        location.href = 'dashboard.html';
    } catch (err) {
        errorBox.textContent = err.errors
            ? Object.values(err.errors).flat().join(' ')
            : err.message;
        errorBox.hidden = false;
    } finally {
        button.disabled = false;
        button.textContent = 'Masuk';
    }
});