# Cuanly — Pencatatan Arus Kas UMKM

Cuanly adalah aplikasi web sederhana untuk mencatat kas masuk dan kas keluar usaha kecil. Dibuat hanya dengan **HTML, CSS, dan JavaScript murni** tanpa framework, backend, atau proses build.

## Fitur
- Dashboard saldo kas saat ini (total pemasukan dikurangi total pengeluaran).
- Ringkasan kas masuk dan keluar, persentase, serta perbandingan visual.
- Tambah, edit, dan hapus transaksi.
- Kategori pemasukan dan pengeluaran.
- Pencarian dan filter transaksi.
- Laporan ringkas berdasarkan kategori.
- Ekspor laporan arus kas ke PDF melalui menu cetak browser (pilih **Save as PDF / Simpan sebagai PDF**).
- Penyimpanan otomatis menggunakan `localStorage`.
- Mode terang dan gelap dengan preferensi tema tersimpan.
- Tampilan responsif untuk desktop dan ponsel.

## Menjalankan secara lokal
1. Unduh atau clone repository ini.
2. Buka folder `cuanly`.
3. Buka `index.html` menggunakan browser.

Tidak perlu instalasi atau server.

## Upload ke GitHub
1. Buat repository baru di GitHub.
2. Upload `index.html`, `style.css`, `script.js`, dan `README.md` ke root repository.
3. Untuk menerbitkan sebagai website, buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, lalu tekan **Save**.

## Catatan data
Data disimpan di `localStorage` browser/perangkat yang digunakan. Data tidak otomatis tersinkron ke perangkat lain dan dapat hilang jika data situs/browser dihapus. Gunakan fitur Ekspor PDF untuk menyimpan laporan. Untuk cadangan data transaksi yang dapat diolah kembali, fitur ekspor CSV belum disediakan pada versi ini. Untuk penggunaan operasional multi-pengguna atau data keuangan penting, diperlukan backend dan sistem pencadangan yang sesuai.

## Struktur folder
```text
cuanly/
├── index.html
├── style.css
├── script.js
└── README.md
```
