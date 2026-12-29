# Rencana: batas waktu dari server dan catat pembayaran

Melanjutkan `PLAN-backend-pesanan.md`. Disetujui 29 Desember 2026: batas waktu tahan dan bagian "catat pembayaran" dari Tugas 4. Tugas 5 dan 6 tidak dikerjakan.

## Perubahan

1. `POST /api/orders` mengembalikan `expiresAt`, sama persis dengan `hold_until` di D1. Browser memakai batas itu, jadi muat ulang tidak mengulang hitung mundur.
2. `POST /api/orders/{id}/pay` mencatat pembayaran simulasi. Tidak ada uang sungguhan dan tidak ada data pembeli yang dikirim.
3. Bayar hanya diterima sebelum batas. Tepat di batas atau sesudahnya ditolak.
4. Mengulang bayar untuk pesanan lunas tetap berhasil. Stok pesanan lunas tidak pernah dikembalikan.
5. Stok pesanan kedaluwarsa dikembalikan satu kali, saat ada operasi buat pesanan atau bayar. Tidak ada cron.

## Cara

- SQL yang bergantung pada waktu ada di `src/server/order-db.ts` dan menerima jam sebagai argumen.
- Kembalikan stok, tandai lunas, dan baca status berjalan dalam satu `batch()`.
- Tes batas waktu memakai SQLite bawaan Node dengan migration asli dan jam yang diatur. Tes browser memakai D1 sementara.

## Status

Selesai.
