# Rencana: Daftar Lagu Konser (Setlist)

Status: `SELESAI`, belum di-commit. Issue: belum ada

## Tujuan

Pembeli bisa melihat lagu yang akan dibawakan sebelum membeli tiket.

## Sumber

- `docs/PRD.md`, bagian "Tentang konser": highlight, lagu andalan, lineup.
- `src/features/concerts/data/highlights.ts`: kartu "Setlist Lagu Andalan" sudah menyebut enam lagu.
- Belum ada gambar desain untuk daftar lagu.

## Usulan

Daftar lagu bernomor di dalam kartu "Setlist Lagu Andalan" pada landing page, tanpa pemutar audio.

| No  | Lagu               |
| --- | ------------------ |
| 1   | Cari Jodoh         |
| 2   | Baik Baik Sayang   |
| 3   | Dik                |
| 4   | Yank               |
| 5   | Nenekku Pahlawanku |
| 6   | Tomat              |

Setiap lagu punya tautan "Dengarkan" yang membuka pencarian YouTube di tab baru. Tautan pencarian tidak memerlukan file audio, kunci API, atau alamat video tertentu.

## Cakupan

| Masuk                        | Belum masuk                         |
| ---------------------------- | ----------------------------------- |
| Daftar enam lagu di landing  | Pemutar audio atau embed di halaman |
| Tautan pencarian per lagu    | Lirik                               |
| Satu daftar untuk semua kota | Setlist berbeda per kota            |

File audio dan lirik tidak dipakai karena hak cipta. Tidak ada lagu tambahan di luar yang sudah ada di data.

## Komponen dan berkas

Memakai `Card` dan `Button` (varian tautan) yang sudah ada. Tidak perlu komponen baru dari shadcn/ui.

| Berkas                                                                | Perubahan                               |
| --------------------------------------------------------------------- | --------------------------------------- |
| `src/features/concerts/data/highlights.ts`                            | Daftar lagu sebagai data, label tautan  |
| `src/features/concerts/components/concert-highlights.tsx`             | Menampilkan daftar di kartu setlist     |
| `src/features/concerts/components/concert-highlights.test.tsx` (baru) | Urutan lagu, alamat tautan, nama tautan |
| `CHANGELOG.md`                                                        | Satu baris                              |

Ketentuan:

- Daftar memakai `<ol>`. Area sentuh tautan minimal 44 px.
- Nama tautan untuk pembaca layar menyebut judul lagu dan bahwa tab baru dibuka.
- Dibuat untuk 390 px dulu, tanpa scroll ke samping di 360 px.

## Cek

1. `pnpm check`, `pnpm build`
2. `pnpm test:e2e:worker`
3. Buka landing di 390 px dan 1280 px, coba dengan keyboard.

## Git

Branch `feat/concert-setlist` dari `main`. Commit, push, dan PR hanya setelah diminta.

## Catatan

Merge ke `main` langsung merilis ke situs publik lewat Workers Builds.
