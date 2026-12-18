# Rencana: Halaman Kebijakan Privasi (`/kebijakan-privasi`)

Status: `DRAF`. Issue: belum ada (perlu dibuat via `/kelola-issue` sebelum pengerjaan)

## Tujuan

Pengunjung, calon pembeli, dan orang tua penonton di bawah 18 tahun bisa membaca secara transparan data pribadi apa saja yang dikumpulkan saat membeli tiket konser Wali, untuk apa data tersebut digunakan, dan bagaimana perlindungan datanya.

## Sumber

- PRD: bagian "Sitemap", "3. Payment Page" (daftar field pembeli: nama lengkap, email, WhatsApp, tanggal lahir, kontak orang tua jika `< 18` tahun), "Kebutuhan non-fungsional" (baris keamanan & privasi: _"Data kartu tidak disimpan"_, _"kumpulkan data seperlunya"_, _"perlu ditinjau tim legal terkait UU Pelindungan Data Pribadi"_), dan "Style guide dan tone" di `docs/PRD.md`
- Desain: **Belum ada di Stitch**. Rencana membuat layar Mobile (`390 px`) dan Desktop (`1280 px`) memakai `mcp_stitch` `generate_screen_from_text`:
  - `projectId`: `17156751329025370758` (`Remix of PRD Design Implementation`)
  - `designSystem`: `assets/canvas_node_node_8462349729380583570` (`Konser Wali — Design System`)
  - Setelah disetujui & digenerate, screenshot cadangan disimpan di `docs/design/07-kebijakan-privasi-hp.png` dan `docs/design/07-kebijakan-privasi-desktop.png` serta dicatat di `docs/design/README.md`.
- Konteks implementasi saat ini: `src/features/orders/order-store.ts` mencatat hanya `buyerName` yang disimpan lokal di `sessionStorage`, dan `PracticeNotice` menjelaskan halaman ini masih studi kasus latihan.

## Komponen

| Elemen di desain                                                               | Komponen                                               | Asal                                                   |
| ------------------------------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------ |
| Kartu bagian kebijakan (data dikumpulkan, tujuan, keamanan, anak `< 18` tahun) | `Card`, `CardHeader`, `CardTitle`, `CardContent`       | Sudah ada (`src/components/ui/card.tsx`)               |
| Penanda status tinjauan legal / mode demo                                      | `Alert`, `AlertTitle`, `AlertDescription` atau `Badge` | Sudah ada (`src/components/ui/alert.tsx`, `badge.tsx`) |
| Tombol `"Lihat Jadwal Konser"` / `"Kembali"`                                   | `Button`                                               | Sudah ada (`src/components/ui/button.tsx`)             |
| Komponen konten privasi (`PrivacyContent`)                                     | `PrivacyContent`                                       | Buat sendiri (susunan konten dari data)                |

## File

| File                                                       | Baru atau diubah | Isinya                                                           |
| ---------------------------------------------------------- | ---------------- | ---------------------------------------------------------------- |
| `docs/design/07-kebijakan-privasi-hp.png` & `-desktop.png` | Baru             | Cadangan screenshot dari Stitch setelah generate                 |
| `docs/design/README.md`                                    | Diubah           | Menambahkan baris layar Kebijakan Privasi (`/kebijakan-privasi`) |
| `src/features/concerts/data/policies.ts` (atau `faqs.ts`)  | Baru / Diubah    | Data poin kebijakan privasi berdasarkan PRD                      |
| `src/features/concerts/components/privacy-content.tsx`     | Baru             | Tampilan kebijakan privasi berbasis Server Component             |
| `src/features/concerts/index.ts`                           | Diubah           | Mengekspor `PrivacyContent`                                      |
| `src/app/kebijakan-privasi/page.tsx`                       | Baru             | Halaman `/kebijakan-privasi`                                     |
| `src/features/concerts/components/landing-footer.tsx`      | Diubah           | Mengaktifkan tautan `<Link href="/kebijakan-privasi">`           |
| `tests/e2e/aksesibilitas.spec.ts`                          | Diubah           | Menambahkan `/kebijakan-privasi` ke daftar uji `pnpm a11y`       |

## Kondisi

- **Memuat**: Tidak berlaku (Server Component membaca data statis).
- **Kosong**: Jika data poin kebijakan kosong, tampilkan pesan singkat bahwa rincian kebijakan privasi belum tersedia.
- **Gagal**: Ditangani `src/app/error.tsx`.
- **Nonaktif**: Tidak ada kontrol interaktif yang bisa nonaktif.
- **Berhasil**: Seluruh poin privasi tampil jelas di `360 px`–`1280 px`, mencantumkan keterbatasan status tinjauan legal dan simulasi demo tanpa mengarang aturan hukum baru.

## Janggal dan pertanyaan

1. **Naskah hukum & UU PDP belum final di PRD**:
   - `docs/PRD.md` menyebut _"Persetujuan orang tua untuk pembeli anak perlu ditinjau tim legal terkait UU Pelindungan Data Pribadi"_, dan belum mencantumkan detail seperti lama penyimpanan data, pihak ketiga payment gateway spesifik, atau alamat email resmi petugas privasi.
   - **Pertanyaan**: Apakah halaman Kebijakan Privasi v1 cukup menampilkan poin-poin yang sudah ada di PRD (jenis data yang dikumpulkan, tujuan pengiriman e-ticket/validasi usia, tidak menyimpan data kartu, serta catatan bahwa naskah final sedang ditinjau tim legal), atau sudah ada draf resmi dari tim legal?
2. **Pembuatan desain di Stitch & Issue GitHub**:
   - Desain belum ada di Stitch. Perlu persetujuan untuk memanggil `stitch/generate_screen_from_text` (Mobile & Desktop) dengan `designSystem: "assets/canvas_node_node_8462349729380583570"`, serta membuat issue baru lewat `/kelola-issue`.

## Langkah

1. Menunggu persetujuan pertanyaan di atas dan izin generate desain Stitch + pembuatan issue GitHub.
2. Membuat issue GitHub lewat `/kelola-issue`.
3. Generate layar Mobile & Desktop `Kebijakan Privasi` di Stitch (`projectId: 17156751329025370758`), review desain, dan simpan cadangan gambar ke `docs/design/`.
4. Susun `PrivacyContent` dan `src/app/kebijakan-privasi/page.tsx`, lalu aktifkan tautan di footer landing.
5. Cek di browser (`360 px`, `390 px`, `1280 px`), navigasi keyboard, lalu jalankan `pnpm check`, `pnpm build`, dan `pnpm a11y`.

## Selesai jika

- [ ] Desain Mobile & Desktop tersedia di Stitch dan tercatat di `docs/design/README.md`
- [ ] Jenis data, tujuan penggunaan, keamanan (tidak simpan kartu), dan persetujuan orang tua sesuai PRD tertulis jelas tanpa aturan hukum karangan
- [ ] Tidak ada scroll ke samping di `360 px` dan tata letak sesuai desain di `1280 px`
- [ ] Tautan `"Kebijakan Privasi"` di footer mengarah ke `/kebijakan-privasi`
- [ ] `pnpm check`, `pnpm build`, dan `pnpm a11y` lolos
