# Rencana: Landing

Status: `SELESAI`. Issue: #1

## Tujuan

Pengunjung menemukan kotanya dan mulai membeli tiket.

## Sumber

- PRD: "1. Landing Page"
- Desain: `docs/design/01-landing-hp.png` dan `01-landing-desktop.png`

## Komponen

| Elemen di desain        | Komponen    | Asal                                          |
| ----------------------- | ----------- | --------------------------------------------- |
| Tombol beli, pilih kota | Button      | Sudah ada                                     |
| Kartu kota, kartu info  | Card        | Sudah ada                                     |
| Status stok             | Badge       | Sudah ada                                     |
| FAQ                     | Accordion   | Sudah ada                                     |
| Menu HP                 | Sheet       | Tambah dari shadcn                            |
| Kartu satu kota         | ConcertCard | Buat sendiri, susunan Card, Badge, dan Button |

## File

| File                                | Baru atau diubah | Isinya                                       |
| ----------------------------------- | ---------------- | -------------------------------------------- |
| `src/app/page.tsx`                  | Diubah           | Memanggil halaman landing                    |
| `src/features/concerts/components/` | Baru             | Header, kartu kota, FAQ, dan susunan halaman |

## Kondisi

Nonaktif: kota yang habis tetap tampil dengan tombol "Tiket Habis". Memuat dan gagal tidak berlaku, karena datanya ada di projek.

## Janggal dan pertanyaan

- Desain menulis nomor WhatsApp. Nomor itu belum tentu milik panitia, jadi diganti "menyusul dari panitia".
- Tautan Kebijakan Privasi tidak dipasang karena teksnya belum ada.
- "Cek Pesanan" menuju ke mana? Diputuskan: `/pembayaran`, yang tahu apakah ada pesanan.

## Langkah

1. Header dan hero
2. Jadwal konser
3. Tentang konser dan FAQ
4. Footer

## Selesai jika

- [x] Tombol utama terlihat tanpa scroll di layar 360 px
- [x] Status tiap kota mengikuti data

## Hasil

`pnpm check`, `pnpm build`, `pnpm test:e2e`, dan `pnpm a11y` lolos. Dibandingkan dengan desain di 390 px dan 1280 px, dan tidak ada scroll ke samping di 360 px. Pada 360 x 640 px, tombol utama berakhir di 505 px.
