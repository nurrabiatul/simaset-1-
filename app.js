const DB_KEY = 'simaset_db_v1';

const defaultDb = {
    pengguna: [
        { id: 1, nama: 'Admin Gudang', email: 'admin@simaset.local', peran: 'Admin' },
        { id: 2, nama: 'Staff Skincare', email: 'staff@simaset.local', peran: 'Staff' }
    ],
    produk: [
        {
            id: 1,
            kode: 'SKN-001',
            nama: 'Niacinamide 10% Serum',
            kategori: 'Serum',
            stok: 24,
            harga: 89000,
            pengguna_id: 1
        },
        {
            id: 2,
            kode: 'SKN-002',
            nama: 'Gentle Hydrating Cleanser',
            kategori: 'Cleanser',
            stok: 4,
            harga: 65000,
            pengguna_id: 2
        }
    ]
};

let db = loadDb();
let currentView = 'produk'; // 'produk' | 'pengguna'

function loadDb() {
    try {
        const raw = localStorage.getItem(DB_KEY);
        if (!raw) {
            localStorage.setItem(DB_KEY, JSON.stringify(defaultDb));
            return structuredClone(defaultDb);
        }
        const parsed = JSON.parse(raw);
        return {
            pengguna: Array.isArray(parsed.pengguna) ? parsed.pengguna : [],
            produk: Array.isArray(parsed.produk) ? parsed.produk : []
        };
    } catch (_) {
        return structuredClone(defaultDb);
    }
}

function saveDb() {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function showAlert(icon, title, text) {
    if (window.SIMASET_FLASH) {
        const f = window.SIMASET_FLASH;
        window.SIMASET_FLASH = null;
        icon = f.icon || icon;
        title = f.title || title;
        text = f.text || text;
    }

    if (typeof Swal !== 'undefined') {
        Swal.fire({
            icon: icon || 'info',
            title: title || 'Informasi',
            text: text || '',
            confirmButtonColor: '#2563eb'
        });
    } else if (text) {
        alert(`${title}: ${text}`);
    }
}

function confirmDelete(label, onConfirm) {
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
            if (result.isConfirmed) {
                onConfirm();
            }
        });
    } else if (confirm(`Apakah Anda yakin ingin menghapus ${label}?`)) {
        onConfirm();
    }
}

function formatRupiah(angka) {
    return 'Rp ' + Number(angka || 0).toLocaleString('id-ID');
}

function nextKodeProduk() {
    const num = db.produk.length + 1;
    return 'SKN-' + String(num).padStart(3, '0');
}

function getKondisiStok(stok) {
    const s = Number(stok || 0);
    if (s <= 0) {
        return { key: 'habis', label: 'Habis (0)', badgeClass: 'badge-stok-kritis', isKritis: true };
    }
    if (s <= 5) {
        return { key: 'menipis', label: `Kritis (${s})`, badgeClass: 'badge-stok-kritis', isKritis: true };
    }
    if (s <= 10) {
        return { key: 'menipis', label: `Menipis (${s})`, badgeClass: 'badge text-bg-warning', isKritis: false };
    }
    return { key: 'aman', label: `Aman (${s})`, badgeClass: 'badge-stok-aman', isKritis: false };
}

function switchView(viewName) {
    currentView = viewName;
    const viewProduk = document.getElementById('viewProduk');
    const viewPengguna = document.getElementById('viewPengguna');
    const btnSwitchView = document.getElementById('btnSwitchView');

    if (viewName === 'pengguna') {
        viewProduk.classList.add('d-none');
        viewPengguna.classList.remove('d-none');
        btnSwitchView.textContent = 'Data Produk';
        renderPengguna();
    } else {
        viewPengguna.classList.add('d-none');
        viewProduk.classList.remove('d-none');
        btnSwitchView.textContent = 'Data Pengguna';
        renderProduk();
    }
}

function renderPenggunaOptions(selectedId = '') {
    const select = document.getElementById('produkPengguna');
    if (!select) return;
    select.innerHTML = '<option value="">-- Pilih Pengguna --</option>';
    db.pengguna.forEach((u) => {
        const opt = document.createElement('option');
        opt.value = String(u.id);
        opt.textContent = `${u.nama} (${u.peran})`;
        if (String(u.id) === String(selectedId)) {
            opt.selected = true;
        }
        select.appendChild(opt);
    });
}

function resetFormProduk() {
    document.getElementById('produkId').value = '';
    document.getElementById('produkKode').value = '';
    document.getElementById('produkKode').placeholder = `Otomatis (${nextKodeProduk()})`;
    document.getElementById('produkNama').value = '';
    document.getElementById('produkKategori').value = '';
    document.getElementById('produkStok').value = '0';
    document.getElementById('produkHarga').value = '0';
    document.getElementById('formProdukTitle').textContent = 'Tambah Produk Skincare Baru';
    document.getElementById('btnBatalEditProduk').classList.add('d-none');
    renderPenggunaOptions('');
}

function renderProduk() {
    renderPenggunaOptions(document.getElementById('produkPengguna')?.value || '');

    const totalEl = document.getElementById('statTotalProduk');
    const amanEl = document.getElementById('statStokAman');
    const menipisEl = document.getElementById('statStokMenipis');
    const kritisEl = document.getElementById('statStokKritis');

    const total = db.produk.length;
    const aman = db.produk.filter((p) => Number(p.stok) > 10).length;
    const menipis = db.produk.filter((p) => Number(p.stok) >= 1 && Number(p.stok) <= 10).length;
    const kritis = db.produk.filter((p) => Number(p.stok) <= 5).length;

    totalEl.textContent = total;
    amanEl.textContent = aman;
    menipisEl.textContent = menipis;
    kritisEl.textContent = kritis;

    const keyword = (document.getElementById('searchInput')?.value || '').trim().toLowerCase();
    const kondisiFilter = document.getElementById('kondisiSelect')?.value || '';

    const filtered = db.produk.filter((p) => {
        const user = db.pengguna.find((u) => Number(u.id) === Number(p.pengguna_id));
        const namaUser = user ? user.nama.toLowerCase() : '';
        const matchKeyword =
            !keyword ||
            String(p.kode).toLowerCase().includes(keyword) ||
            String(p.nama).toLowerCase().includes(keyword) ||
            String(p.kategori).toLowerCase().includes(keyword) ||
            namaUser.includes(keyword);

        const stok = Number(p.stok || 0);
        let matchKondisi = true;
        if (kondisiFilter === 'aman') matchKondisi = stok > 10;
        else if (kondisiFilter === 'menipis') matchKondisi = stok >= 1 && stok <= 10;
        else if (kondisiFilter === 'habis') matchKondisi = stok <= 0;

        return matchKeyword && matchKondisi;
    });

    const tbody = document.getElementById('tabelProdukBody');
    tbody.innerHTML = '';

    if (filtered.length === 0) {
        tbody.innerHTML =
            '<tr><td colspan="9" class="text-center py-4 text-muted">Belum ada data produk yang sesuai.</td></tr>';
        return;
    }

    filtered.forEach((p, idx) => {
        const user = db.pengguna.find((u) => Number(u.id) === Number(p.pengguna_id));
        const infoStok = getKondisiStok(p.stok);
        const tr = document.createElement('tr');
        if (infoStok.isKritis) {
            tr.className = 'row-stok-kritis';
        }

        tr.innerHTML = `
            <td>${idx + 1}</td>
            <td><code>${escapeHtml(p.kode)}</code></td>
            <td class="fw-semibold">${escapeHtml(p.nama)}</td>
            <td>${escapeHtml(p.kategori)}</td>
            <td>${Number(p.stok)}</td>
            <td><span class="${infoStok.badgeClass}">${escapeHtml(infoStok.label)}</span></td>
            <td>${formatRupiah(p.harga)}</td>
            <td>${escapeHtml(user ? user.nama : '-')}</td>
            <td>
                <div class="d-flex gap-1">
                    <button type="button" class="btn btn-sm btn-warning btn-edit-produk" data-id="${p.id}">Edit</button>
                    <button type="button" class="btn btn-sm btn-danger btn-hapus-produk" data-id="${p.id}" data-label="${escapeHtml(p.nama)}">Hapus</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.btn-edit-produk').forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = Number(btn.getAttribute('data-id'));
            const item = db.produk.find((p) => Number(p.id) === id);
            if (!item) return;

            document.getElementById('produkId').value = item.id;
            document.getElementById('produkKode').value = item.kode;
            document.getElementById('produkNama').value = item.nama;
            document.getElementById('produkKategori').value = item.kategori;
            document.getElementById('produkStok').value = item.stok;
            document.getElementById('produkHarga').value = item.harga;
            renderPenggunaOptions(item.pengguna_id);
            document.getElementById('formProdukTitle').textContent = `Edit Produk (${item.kode})`;
            document.getElementById('btnBatalEditProduk').classList.remove('d-none');
            document.getElementById('form-produk').scrollIntoView({ behavior: 'smooth' });
        });
    });

    tbody.querySelectorAll('.btn-hapus-produk').forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = Number(btn.getAttribute('data-id'));
            const label = btn.getAttribute('data-label') || 'produk ini';
            confirmDelete(label, () => {
                db.produk = db.produk.filter((p) => Number(p.id) !== id);
                saveDb();
                renderProduk();
                showAlert('success', 'Terhapus', `Produk "${label}" berhasil dihapus.`);
            });
        });
    });
}

function resetFormPengguna() {
    document.getElementById('penggunaId').value = '';
    document.getElementById('penggunaNama').value = '';
    document.getElementById('penggunaEmail').value = '';
    document.getElementById('penggunaPeran').value = 'Staff';
    document.getElementById('formPenggunaTitle').textContent = 'Tambah Pengguna Baru';
    document.getElementById('btnBatalEditPengguna').classList.add('d-none');
}

function renderPengguna() {
    document.getElementById('statTotalPengguna').textContent = db.pengguna.length;
    const tbody = document.getElementById('tabelPenggunaBody');
    tbody.innerHTML = '';

    if (db.pengguna.length === 0) {
        tbody.innerHTML =
            '<tr><td colspan="6" class="text-center py-4 text-muted">Belum ada data pengguna.</td></tr>';
        return;
    }

    db.pengguna.forEach((u, idx) => {
        const jumlahProduk = db.produk.filter((p) => Number(p.pengguna_id) === Number(u.id)).length;
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${idx + 1}</td>
            <td class="fw-semibold">${escapeHtml(u.nama)}</td>
            <td>${escapeHtml(u.email)}</td>
            <td><span class="badge text-bg-light border">${escapeHtml(u.peran)}</span></td>
            <td>${jumlahProduk} produk</td>
            <td>
                <div class="d-flex gap-1">
                    <button type="button" class="btn btn-sm btn-warning btn-edit-pengguna" data-id="${u.id}">Edit</button>
                    <button type="button" class="btn btn-sm btn-danger btn-hapus-pengguna" data-id="${u.id}" data-label="${escapeHtml(u.nama)}">Hapus</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.btn-edit-pengguna').forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = Number(btn.getAttribute('data-id'));
            const user = db.pengguna.find((u) => Number(u.id) === id);
            if (!user) return;
            document.getElementById('penggunaId').value = user.id;
            document.getElementById('penggunaNama').value = user.nama;
            document.getElementById('penggunaEmail').value = user.email;
            document.getElementById('penggunaPeran').value = user.peran || 'Staff';
            document.getElementById('formPenggunaTitle').textContent = 'Edit Pengguna';
            document.getElementById('btnBatalEditPengguna').classList.remove('d-none');
        });
    });

    tbody.querySelectorAll('.btn-hapus-pengguna').forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = Number(btn.getAttribute('data-id'));
            const label = btn.getAttribute('data-label') || 'pengguna ini';
            confirmDelete(label, () => {
                db.pengguna = db.pengguna.filter((u) => Number(u.id) !== id);
                db.produk = db.produk.map((p) =>
                    Number(p.pengguna_id) === id ? { ...p, pengguna_id: '' } : p
                );
                saveDb();
                renderPengguna();
                showAlert('success', 'Terhapus', `Pengguna "${label}" berhasil dihapus.`);
            });
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('btnSwitchView').addEventListener('click', (e) => {
        e.preventDefault();
        switchView(currentView === 'produk' ? 'pengguna' : 'produk');
    });

    document.getElementById('btnBatalEditProduk').addEventListener('click', resetFormProduk);
    document.getElementById('btnBatalEditPengguna').addEventListener('click', resetFormPengguna);

    document.getElementById('formProduk').addEventListener('submit', (e) => {
        e.preventDefault();
        const idVal = document.getElementById('produkId').value;
        const kodeInput = document.getElementById('produkKode').value.trim();
        const nama = document.getElementById('produkNama').value.trim();
        const kategori = document.getElementById('produkKategori').value.trim();
        const penggunaId = document.getElementById('produkPengguna').value;
        const stok = Math.max(0, parseInt(document.getElementById('produkStok').value, 10) || 0);
        const harga = Math.max(0, parseFloat(document.getElementById('produkHarga').value) || 0);

        if (!nama || !kategori) {
            showAlert('warning', 'Validasi Gagal', 'Nama produk dan kategori wajib diisi.');
            return;
        }

        if (idVal) {
            const idx = db.produk.findIndex((p) => Number(p.id) === Number(idVal));
            if (idx !== -1) {
                db.produk[idx] = {
                    ...db.produk[idx],
                    kode: kodeInput || db.produk[idx].kode,
                    nama,
                    kategori,
                    stok,
                    harga,
                    pengguna_id: penggunaId ? Number(penggunaId) : ''
                };
                saveDb();
                resetFormProduk();
                renderProduk();
                showAlert('success', 'Berhasil', 'Data produk berhasil diperbarui.');
            }
        } else {
            const nextId = db.produk.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1;
            db.produk.push({
                id: nextId,
                kode: kodeInput || nextKodeProduk(),
                nama,
                kategori,
                stok,
                harga,
                pengguna_id: penggunaId ? Number(penggunaId) : ''
            });
            saveDb();
            resetFormProduk();
            renderProduk();
            showAlert('success', 'Berhasil', 'Produk baru berhasil ditambahkan.');
        }
    });

    document.getElementById('formFilter').addEventListener('submit', (e) => {
        e.preventDefault();
        renderProduk();
    });

    document.getElementById('btnResetFilter').addEventListener('click', () => {
        document.getElementById('searchInput').value = '';
        document.getElementById('kondisiSelect').value = '';
        renderProduk();
    });

    document.getElementById('formPengguna').addEventListener('submit', (e) => {
        e.preventDefault();
        const idVal = document.getElementById('penggunaId').value;
        const nama = document.getElementById('penggunaNama').value.trim();
        const email = document.getElementById('penggunaEmail').value.trim();
        const peran = document.getElementById('penggunaPeran').value || 'Staff';

        if (!nama || !email) {
            showAlert('warning', 'Validasi Gagal', 'Nama dan email pengguna wajib diisi.');
            return;
        }

        if (idVal) {
            const idx = db.pengguna.findIndex((u) => Number(u.id) === Number(idVal));
            if (idx !== -1) {
                db.pengguna[idx] = { ...db.pengguna[idx], nama, email, peran };
                saveDb();
                resetFormPengguna();
                renderPengguna();
                showAlert('success', 'Berhasil', 'Data pengguna berhasil diperbarui.');
            }
        } else {
            const nextId = db.pengguna.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0) + 1;
            db.pengguna.push({ id: nextId, nama, email, peran });
            saveDb();
            resetFormPengguna();
            renderPengguna();
            showAlert('success', 'Berhasil', 'Pengguna baru berhasil ditambahkan.');
        }
    });

    resetFormProduk();
    renderProduk();
    showAlert();
});

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&')
        .replace(/</g, '<')
        .replace(/>/g, '>')
        .replace(/"/g, '"')
        .replace(/'/g, ''');
}
