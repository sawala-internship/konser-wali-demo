# Kontrak API

Kesepakatan bentuk data antara frontend dan backend. Ditulis sebelum keduanya mulai, supaya tidak saling menunggu.

Status: "Buat pesanan" is implemented in `src/app/api/orders/route.ts`. Payment is still simulated, but the server records it, see "Record payment".

1. Frontend mengusulkan sesuai kebutuhan halaman.
2. Backend memeriksa dan menyetujui.
3. Kalau perlu berubah, ubah file ini dan `src/features/orders/api-contract.ts` dulu, baru kodenya.

## Buat pesanan

`POST /api/orders`

Dikirim frontend. Harga tidak dikirim, karena dihitung backend.

```json
{ "concert": "jakarta", "tickets": { "festival": 2 } }
```

On success the status is `201`. `total` is in rupiah and includes the service fee. Tickets are held for `holdMinutes`, which the server decides: normally 15, and 1 only during a local test with `pnpm start:hold-1m`. The frontend does not send it and cannot choose it.

`expiresAt` is the deadline in milliseconds since 1970, equal to `hold_until` in the database. The frontend uses it as is, so a reload does not restart the countdown.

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

## Record payment

`POST /api/orders/{id}/pay`

No request body. No real money is involved and no buyer data is sent. The server accepts it only before `expiresAt`; at the deadline or later it is rejected.

Success is status `200`. It is safe to retry: a paid order gets the same answer.

```json
{ "id": "WALI-8921", "status": "paid" }
```

A lapsed order is rejected with status `409` and `ORDER_EXPIRED`. An unknown ID gets `404` with `ORDER_NOT_FOUND`.

```json
{ "code": "ORDER_EXPIRED" }
```

## Tes

`src/features/orders/api-contract.test.ts` membaca contoh di file ini. Kalau contoh, data pengganti, dan kontraknya tidak sama, `pnpm test` gagal.

Saat backend siap, periksa jawabannya dengan `createOrderResponseSchema.parse(...)`. Halamannya tidak perlu diubah.
