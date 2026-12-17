# Rencana: Detail event

Status: `SELESAI`. Issue: #2

## Tujuan

Pembeli tahu semua yang perlu diketahui, lalu memilih tiket.

## Sumber

- PRD: "2. Detail Event"
- Desain: `docs/design/02-detail-hp.png`. Versi desktop tidak ada

## Komponen

| Elemen di desain       | Komponen               | Asal                              |
| ---------------------- | ---------------------- | --------------------------------- |
| Tambah, kurang, lanjut | Button                 | Sudah ada                         |
| Kategori tiket         | Card, Badge, Separator | Sudah ada                         |
| Syarat                 | Accordion              | Sudah ada                         |
| Denah zona             | StageMap               | Buat sendiri, tidak ada di shadcn |

## File

| File                                    | Baru atau diubah | Isinya                                                   |
| --------------------------------------- | ---------------- | -------------------------------------------------------- |
| `src/app/konser/[slug]/page.tsx`        | Diubah           | Memilih konser dari alamat                               |
| `src/features/orders/components/`       | Baru             | Info konser, denah, pilihan tiket, dan bar bawah         |
| `src/components/shared/page-header.tsx` | Baru             | Header dengan tombol kembali, dipakai juga di pembayaran |

## Kondisi

Nonaktif: tombol lanjut mati sebelum ada tiket, tombol tambah mati di 4 tiket. Habis: kategori tanpa tombol jumlah. Alamat kota yang salah menampilkan halaman tidak ditemukan.

## Janggal dan pertanyaan

- Desain menulis "Tiket tersedia" di foto, PRD menulis "Masih ada". Mengikuti PRD.
- Kartu yang habis di desain terlalu redup untuk dibaca. Teksnya memakai warna sekunder.
- Desktop tidak digambar. Dibuat dua kolom: info di kiri, tiket di kanan.

## Langkah

1. Info konser
2. Denah dan kategori tiket
3. Syarat
4. Bar bawah dan aturan jumlah

## Selesai jika

- [x] Tombol lanjut aktif hanya jika ada tiket
- [x] Maksimal 4 tiket untuk semua kategori
- [x] Kategori habis tidak bisa dipilih

## Hasil

`pnpm check`, `pnpm build`, `pnpm test:e2e`, dan `pnpm a11y` lolos. Dibandingkan dengan desain di 390 px dan 1280 px, dan tidak ada scroll ke samping di 360 px.
