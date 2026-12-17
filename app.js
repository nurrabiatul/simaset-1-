document.addEventListener('DOMContentLoaded', () => {
    // Tampilkan notifikasi flash dari server jika ada
    if (window.SIMASET_FLASH) {
        const { icon, title, text } = window.SIMASET_FLASH;
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                icon: icon || 'info',
                title: title || 'Informasi',
                text: text || '',
                confirmButtonColor: '#2563eb',
                showClass: {
                    popup: 'animate__animated animate__fadeInDown animate__faster'
                }
            });
        } else {
            alert(`${title || 'Informasi'}: ${text || ''}`);
        }
    }

    // Konfirmasi hapus menggunakan SweetAlert2
    document.querySelectorAll('.btn-hapus').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const url = btn.getAttribute('href');
            const label = btn.getAttribute('data-label') || 'data ini';

            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    title: 'Konfirmasi Hapus',
                    html: `Apakah Anda yakin ingin menghapus <strong>${escapeHtml(label)}</strong>?`,
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonColor: '#dc2626',
                    cancelButtonColor: '#64748b',
                    confirmButtonText: 'Ya, Hapus!',
                    cancelButtonText: 'Batal',
                    reverseButtons: true
                }).then((result) => {
                    if (result.isConfirmed && url) {
                        window.location.href = url;
                    }
                });
            } else if (confirm(`Apakah Anda yakin ingin menghapus ${label}?`) && url) {
                window.location.href = url;
            }
        });
    });

    // Interaksi halaman statis GitHub Pages (jika berjalan tanpa backend PHP)
    const formProdukStatic = document.getElementById('formProdukStatic');
    if (formProdukStatic) {
        formProdukStatic.addEventListener('submit', (e) => {
            e.preventDefault();
            const payload = {
                icon: 'info',
                title: 'Mode Tampilan GitHub Pages',
                text: 'Penyimpanan ke database MySQL (db_simaset) berjalan di server PHP/MySQL.'
            };
            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    ...payload,
                    confirmButtonColor: '#2563eb'
                });
            } else {
                alert(payload.text);
            }
        });
    }

    const formFilterStatic = document.getElementById('formFilterStatic');
    if (formFilterStatic) {
        formFilterStatic.addEventListener('submit', (e) => {
            e.preventDefault();
            const keyword = document.getElementById('searchInput')?.value.trim() || '';
            const kondisi = document.getElementById('kondisiSelect')?.value || '';
            const tbody = document.getElementById('tabelProdukBody');
            if (tbody) {
                tbody.innerHTML =
                    '<tr><td colspan="9" class="text-center py-4">' +
                    'Filter statis (Pencarian: <strong>' + escapeHtml(keyword || '-') + '</strong>, Kondisi: <strong>' + escapeHtml(kondisi || 'Semua') + '</strong>) — ' +
                    'data asli diambil dari database MySQL saat dijalankan di server PHP.' +
                    '</td></tr>';
            }
        });
    }

    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            const tbody = document.getElementById('tabelProdukBody');
            if (tbody) {
                tbody.innerHTML =
                    '<tr><td colspan="9" class="text-center py-4">' +
                    'Tampilan statis GitHub Pages — jalankan di server PHP & MySQL (seperti Laragon) untuk mengelola data <code>db_simaset</code>.' +
                    '</td></tr>';
            }
        });
    }
});

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&')
        .replace(/</g, '<')
        .replace(/>/g, '>')
        .replace(/"/g, '"')
        .replace(/'/g, ''');
}
