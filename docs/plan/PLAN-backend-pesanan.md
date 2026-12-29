# Rencana: backend pesanan

Sumber: `docs/HANDOFF-BACKEND.md`. Tugas 0 sampai 3 sudah disetujui. Tugas 4 sampai 6 tidak dikerjakan di sini.

| Tugas | Isi                                                        | Status  |
| ----- | ---------------------------------------------------------- | ------- |
| 0     | Satu Worker lewat vinext, konfigurasi Cloudflare, dan CI   | Selesai |
| 1     | Database D1 lokal, migration, tipe, dan skrip              | Selesai |
| 2     | `POST /api/orders` dengan tes API                          | Selesai |
| 3     | "Lanjut Bayar" memanggil API, termasuk kondisi tiket habis | Selesai |

## Tambahan di luar handoff

- Tes browser memakai database D1 lokal baru di setiap run, jadi bisa diulang tanpa menunggu.
- `pnpm start:hold-1m` menahan tiket 1 menit untuk uji di laptop. Normalnya tetap 15 menit.

## Batas

- Hanya database lokal. Tidak ada `--remote`, `wrangler deploy`, atau `wrangler d1 create`.
- Email, WhatsApp, dan tanggal lahir pembeli tidak dikirim ke server.
