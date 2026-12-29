# Kontrak API

Kesepakatan bentuk data antara frontend dan backend. Ditulis sebelum keduanya mulai, supaya tidak saling menunggu.

Status: "Buat pesanan" sudah ada di `src/app/api/orders/route.ts`. Pembayaran masih simulasi di browser.

1. Frontend mengusulkan sesuai kebutuhan halaman.
2. Backend memeriksa dan menyetujui.
3. Kalau perlu berubah, ubah file ini dan `src/features/orders/api-contract.ts` dulu, baru kodenya.

## Buat pesanan

`POST /api/orders`

Dikirim frontend. Harga tidak dikirim, karena dihitung backend.

```json
{ "concert": "jakarta", "tickets": { "festival": 2 } }
```

Diterima kalau berhasil, status `201`. `total` dalam rupiah dan sudah termasuk biaya layanan. Tiket ditahan selama `holdMinutes`, yang ditentukan server: normalnya 15, dan 1 hanya saat diuji di laptop lewat `pnpm start:hold-1m`. Frontend tidak mengirim dan tidak bisa memilih lamanya.

```json
{ "id": "WALI-8921", "total": 365000, "holdMinutes": 15 }
```

Diterima kalau tiketnya habis, status `409`.

```json
{ "code": "SOLD_OUT" }
```

Kalau permintaannya salah (lebih dari 4 tiket, atau kota dan kategorinya tidak ada), status `400` dengan kode `INVALID_REQUEST`.

## Tes

`src/features/orders/api-contract.test.ts` membaca contoh di file ini. Kalau contoh, data pengganti, dan kontraknya tidak sama, `pnpm test` gagal.

Saat backend siap, periksa jawabannya dengan `createOrderResponseSchema.parse(...)`. Halamannya tidak perlu diubah.
