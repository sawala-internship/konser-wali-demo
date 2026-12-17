# Rencana: Pembayaran

Status: `SELESAI`. Issue: #3

## Tujuan

Pembeli mengisi data dan membayar sebelum tiketnya dilepas.

## Sumber

- PRD: "3. Payment Page", termasuk "Kondisi selain form"
- Desain: `docs/design/03-pembayaran-hp.png` dan `03-pembayaran-desktop.png`

## Komponen

| Elemen di desain                     | Komponen     | Asal                                                                 |
| ------------------------------------ | ------------ | -------------------------------------------------------------------- |
| Isian                                | Field, Input | Sudah ada                                                            |
| Cara bayar                           | RadioGroup   | Sudah ada                                                            |
| Persetujuan                          | Checkbox     | Sudah ada                                                            |
| Memuat                               | Skeleton     | Sudah ada                                                            |
| Menunggu, gagal, waktu habis, kosong | StatusCard   | Buat sendiri dari Card, supaya semua kondisi memakai kartu yang sama |

## File

| File                                    | Baru atau diubah | Isinya                                   |
| --------------------------------------- | ---------------- | ---------------------------------------- |
| `src/app/pembayaran/page.tsx`           | Diubah           | Membaca `?simulasi=gagal`                |
| `src/features/orders/components/`       | Baru             | Form, cara bayar, ringkasan, dan kondisi |
| `src/features/orders/use-now.ts`        | Baru             | Jam untuk hitung mundur                  |
| `src/components/shared/status-card.tsx` | Baru             | Kartu kondisi                            |

## Kondisi

Memuat, menunggu, gagal, waktu habis, dan tanpa pesanan. Semuanya mengikuti tabel di PRD.

## Janggal dan pertanyaan

- Di HP, desain memisahkan kartu persetujuan dari ringkasan. Di sini digabung seperti versi desktop, supaya isiannya satu.
- Hitung mundur ada di bawah header pada semua ukuran, tidak di dalam header seperti desain desktop.
- `?simulasi=gagal` hanya menggagalkan percobaan pertama, supaya "Coba Lagi" bisa diperlihatkan.

## Langkah

1. Data pembeli dan validasi
2. Persetujuan orang tua
3. Cara bayar dan ringkasan
4. Hitung mundur dan semua kondisi

## Selesai jika

- [x] Setiap isian yang salah punya pesan di bawahnya
- [x] Pembeli di bawah 18 tahun diminta persetujuan dan kontak orang tua
- [x] Ada pesan saat 15 menit habis
- [x] Total di ringkasan sama dengan total di tombol bayar
- [x] Klik berkali-kali tidak membuat tagihan ganda
- [x] Kondisi menunggu, gagal, dan waktu habis memakai kartu yang sama
- [x] Isian tidak hilang saat pembayaran gagal
- [x] Tanpa pesanan, halaman mengajak memilih tiket

## Hasil

`pnpm check`, `pnpm build`, `pnpm test:e2e`, dan `pnpm a11y` lolos. Dibandingkan dengan desain di 390 px dan 1280 px, dan tidak ada scroll ke samping di 360 px. Cek otomatis sempat menemukan tiga tombol pilihan tanpa nama untuk pembaca layar. Sudah diperbaiki.
