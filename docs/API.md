# Kontrak API

Kesepakatan bentuk data antara frontend dan backend. Ditulis sebelum keduanya mulai, supaya tidak saling menunggu.

Status: "Buat pesanan" sudah ada di `src/app/api/orders/route.ts`. Pembayaran tetap simulasi, tetapi hasilnya dicatat di server lewat "Catat pembayaran".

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

`expiresAt` adalah batas waktu dalam milidetik sejak 1970, sama dengan `hold_until` di database. Frontend memakai nilai ini apa adanya, jadi muat ulang tidak mengulang hitung mundur.

```json
{
  "id": "WALI-8921",
  "total": 365000,
  "holdMinutes": 15,
  "expiresAt": 1798518625180
}
```

Diterima kalau tiketnya habis, status `409`.

```json
{ "code": "SOLD_OUT" }
```

Kalau permintaannya salah (lebih dari 4 tiket, atau kota dan kategorinya tidak ada), status `400` dengan kode `INVALID_REQUEST`.

## Catat pembayaran

`POST /api/orders/{id}/pay`

Tanpa isi permintaan. Tidak ada uang sungguhan dan tidak ada data pembeli yang dikirim. Server hanya menerima sebelum `expiresAt`; tepat di batas atau sesudahnya ditolak.

Berhasil, status `200`. Aman diulang: pesanan yang sudah lunas dijawab sama.

```json
{ "id": "WALI-8921", "status": "paid" }
```

Ditolak karena lewat waktu, status `409` dengan `ORDER_EXPIRED`. Kode yang tidak dikenal dijawab `404` dengan `ORDER_NOT_FOUND`.

```json
{ "code": "ORDER_EXPIRED" }
```

## Tes

`src/features/orders/api-contract.test.ts` membaca contoh di file ini. Kalau contoh, data pengganti, dan kontraknya tidak sama, `pnpm test` gagal.

Saat backend siap, periksa jawabannya dengan `createOrderResponseSchema.parse(...)`. Halamannya tidak perlu diubah.
