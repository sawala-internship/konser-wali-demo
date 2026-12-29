# Rencana: Denah Zona Panggung di Detail Event

Status: `SELESAI`, menunggu review PR. Issue: belum ada (lanjutan #2, yang sengaja melewati denah)

## Tujuan

Di `/konser/[slug]`, pembeli melihat posisi panggung dan area tiket sebelum memilih kategori.

## Sumber

- `docs/design/02-detail-hp.html` dan `02-detail-desktop.html`, bagian "DENAH ZONA PANGGUNG".
- `docs/plan/PLAN-detail-event.md`: denah tidak dibuat di issue #2.
- Data kategori dan status di `src/features/concerts/data/concerts.ts`.

## Cakupan

| Masuk                                 | Belum masuk                           |
| ------------------------------------- | ------------------------------------- |
| Denah statis: panggung dan area tiket | Klik area untuk memilih tiket         |
| Area mengikuti kategori tiap kota     | Pilih nomor kursi (di luar PRD)       |
| Tampilan HP dan desktop sesuai desain | Denah berbeda bentuk untuk tiap venue |

## Perilaku

| Kota     | Area yang digambar                   |
| -------- | ------------------------------------ |
| Jakarta  | Festival, Tribun VIP, Tribun Reguler |
| Bandung  | Festival, Tribun VIP                 |
| Surabaya | Festival                             |

- Area yang habis diredupkan dan diberi tulisan "Sold out", sehingga status tidak hanya terbaca dari warna.
- Posisi HP: di bawah judul "Mau nonton dari mana?", sebelum kartu kategori.
- Posisi desktop: kolom kanan, di atas ringkasan pesanan.
- Teks mengikuti desain: "Denah zona panggung", "Non-seated / zona", "Panggung Wali".

## Komponen dan berkas

`VenueMap` dibuat sendiri sebagai SVG di dalam `Card`, karena `src/components/ui` dan shadcn/ui tidak punya komponen denah.

| Berkas                                                       | Perubahan                               |
| ------------------------------------------------------------ | --------------------------------------- |
| `src/features/concerts/components/venue-map.tsx` (baru)      | Server Component, menerima `categories` |
| `src/features/concerts/components/venue-map.test.tsx` (baru) | Area per kota dan penanda sold out      |
| `src/features/concerts/data/detail-copy.ts`                  | Label denah                             |
| `src/features/concerts/index.ts`                             | Ekspor `VenueMap`                       |
| `src/app/konser/[slug]/page.tsx` dan komponen terkait        | Menyusun posisi HP dan desktop          |
| `CHANGELOG.md`                                               | Satu baris                              |

Ketentuan:

- Warna dari token di `globals.css`, tanpa kode warna langsung. Coral hanya pada garis panggung.
- SVG diberi nama yang menyebut area dan statusnya untuk pembaca layar.
- Hanya satu denah yang terbaca pada satu lebar layar.

## Cek

1. `pnpm check`
2. `pnpm db:migrate`, lalu `pnpm build`
3. `pnpm test:e2e:worker` dan `pnpm a11y`
4. Buka ketiga kota di 390 px dan 1280 px, pastikan tidak ada scroll ke samping di 360 px.

## Git

Branch `feat/venue-layout` dibuat dari `origin/main`. Setelah cek lolos: commit, push, lalu PR ke `main`. Perubahan OpenNext tidak ikut.

## Catatan

- Denah bersifat ilustrasi dari desain, bukan ukuran asli venue.
- Kalau Workers Builds sudah disambungkan ke repo, merge ke `main` akan langsung merilis ke situs publik.
