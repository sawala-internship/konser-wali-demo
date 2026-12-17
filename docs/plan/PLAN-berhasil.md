# Rencana: Berhasil

Status: `SELESAI`. Issue: #4

## Tujuan

Pembeli yakin tiketnya aman dan bisa menyimpannya.

## Sumber

- PRD: "4. Success Page"
- Desain: `docs/design/04-berhasil-hp.png`. Versi desktop tidak ada

## Komponen

| Elemen di desain        | Komponen               | Asal                                 |
| ----------------------- | ---------------------- | ------------------------------------ |
| Kartu tiket dan panduan | Card, Badge, Separator | Sudah ada                            |
| Peringatan QR           | Alert                  | Sudah ada                            |
| Kode QR                 | qrcode.react           | Sudah terpasang, tidak ada di shadcn |

## File

| File                              | Baru atau diubah | Isinya                                          |
| --------------------------------- | ---------------- | ----------------------------------------------- |
| `src/app/berhasil/page.tsx`       | Diubah           | Memanggil halaman berhasil                      |
| `src/features/orders/components/` | Baru             | Halaman dan kartu tiket                         |
| `src/features/orders/tickets.ts`  | Baru             | Kode tiket, berkas kalender, dan pesan WhatsApp |

## Kondisi

Memuat dan tanpa pesanan. Pesanan yang belum dibayar dikembalikan ke pembayaran.

## Janggal dan pertanyaan

- Nomor pesanan tampil dua kali di desain. Di sini cukup sekali, dekat judul.
- Kode tiket di desain berbeda dari nomor pesanan. Di sini kodenya nomor pesanan ditambah huruf, supaya mudah dilacak.
- "Download E-Ticket" membuka jendela cetak, lalu pilih simpan sebagai PDF.
- Jam selesai konser tidak ada di PRD, jadi tidak ditulis di kalender.

## Langkah

1. Judul dan nomor pesanan
2. Kartu tiket
3. Tombol simpan dan bagikan
4. Panduan hari-H

## Selesai jika

- [x] Satu QR berbeda untuk setiap tiket
- [x] Pesan WhatsApp tidak menyertakan QR atau kode tiket
- [x] Tanpa pesanan, halaman mengajak memilih tiket

## Hasil

`pnpm check`, `pnpm build`, `pnpm test:e2e`, dan `pnpm a11y` lolos. Dibandingkan dengan desain di 390 px dan 1280 px, dan tidak ada scroll ke samping di 360 px. Email tidak benar-benar dikirim, karena ini simulasi.
