// Tombol menu (☰) membuka/menutup sidebar.
// Tombolnya baru tampil di layar HP pada tahap responsif nanti.
const menuToggle = document.querySelector('#menu-toggle');

menuToggle?.addEventListener('click', () => {
    document.body.classList.toggle('sidebar-open');
});