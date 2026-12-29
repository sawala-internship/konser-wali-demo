# Rencana: Landing Page (`/`)

Status: `SELESAI`. Issue: #1

## Tujuan

Pengunjung baru dapat langsung memahami tur konser Wali di 3 kota, melihat harga mulai serta ketersediaan tiket per kota, membaca informasi konser dan FAQ, lalu memilih kota yang masih tersedia menuju `/konser/<kota>`.

## Sumber

- PRD: bagian "1. Landing Page" dan "Style guide dan tone" di `docs/PRD.md`
- Desain:
  - URL Stitch yang diberikan (berhasil diambil via MCP `stitch/get_screen` & `stitch/download_file`):
    - Desktop (`1280×2175`): `projects/17156751329025370758/screens/node_12969167946445523576` (`Landing Page (Desktop) — Konser Wali`)
    - Mobile (`390×2791`): `projects/17156751329025370758/screens/node_198848997028403182` (`Landing Page — Konser Wali`)
    - Design System: `assets/canvas_node_node_8462349729380583570` (`Konser Wali — Design System`)
  - Cadangan gambar: `docs/design/01-landing-hp.png` dan `docs/design/01-landing-desktop.png`
- Data: `concerts`, `faqs`, `lowestPrice` dari `@/features/concerts`; `formatDate`, `formatRupiah` dari `@/lib/format`

## Komponen

| Elemen di desain                                       | Komponen                                                             | Asal                                                  |
| ------------------------------------------------------ | -------------------------------------------------------------------- | ----------------------------------------------------- |
| Tombol `"Beli Tiket"`, `"Amankan Tiketku"`, CTA kota   | `Button`                                                             | Sudah ada (`src/components/ui/button.tsx`)            |
| Menu mobile dari ikon hamburger (`≡`)                  | `Sheet`, `SheetTrigger`, `SheetContent`                              | Tambah dari shadcn (`pnpm ui:add sheet`)              |
| Kartu jadwal kota & kartu "Tentang konser"             | `Card`, `CardHeader`, `CardTitle`, `CardContent`, `CardFooter`       | Sudah ada (`src/components/ui/card.tsx`)              |
| Status tiket (`Masih ada`, `Hampir habis`, `Sold out`) | `Badge` (varian `success`, `brand`, `outline`)                       | Sudah ada (`src/components/ui/badge.tsx`)             |
| Daftar FAQ                                             | `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent` | Sudah ada (`src/components/ui/accordion.tsx`)         |
| Navbar (`WALI LIVE`, menu anchor, CTA)                 | `LandingNavbar`                                                      | Buat sendiri (susunan header sesuai desain)           |
| Hero (foto `/images/panggung.jpg`, pill tur, H1, CTA)  | `LandingHero`                                                        | Buat sendiri (tata letak hero 1/2 kolom)              |
| Daftar jadwal kota                                     | `ConcertSchedule`                                                    | Buat sendiri (komposisi kartu jadwal dari data)       |
| Info setlist & jam pintu                               | `ConcertHighlights`                                                  | Buat sendiri (komposisi 2 kartu info konser)          |
| Section FAQ                                            | `ConcertFaq`                                                         | Buat sendiri (tata letak 2 kolom desktop + Accordion) |
| Footer landing                                         | `LandingFooter`                                                      | Buat sendiri (kontak penyelenggara & tautan bawah)    |

## File

| File                                                      | Baru atau diubah | Isinya                                                                                |
| --------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------- |
| `src/components/ui/sheet.tsx`                             | Baru             | Komponen Sheet shadcn/ui untuk drawer menu navigasi mobile                            |
| `src/features/concerts/data/highlights.ts`                | Baru             | Konten terstruktur hero, jadwal, "Tentang konser", FAQ, dan footer                    |
| `src/features/concerts/components/landing-navbar.tsx`     | Baru             | Navbar responsif (desktop links + mobile `Sheet` drawer)                              |
| `src/features/concerts/components/landing-hero.tsx`       | Baru             | Section hero dengan foto panggung, judul, subjudul, dan CTA `#jadwal`                 |
| `src/features/concerts/components/concert-schedule.tsx`   | Baru             | Section "Wali mampir ke mana aja?" berisi 3 kartu kota                                |
| `src/features/concerts/components/concert-highlights.tsx` | Baru             | Section "Dari Cari Jodoh..." berisi 2 kartu highlight konser                          |
| `src/features/concerts/components/concert-faq.tsx`        | Baru             | Section "Masih penasaran?" dengan `Accordion` dari data `faqs`                        |
| `src/features/concerts/components/landing-footer.tsx`     | Baru             | Footer "Ada kendala? Chat kami aja."                                                  |
| `src/features/concerts/index.ts`                          | Diubah           | Mengekspor komponen landing agar `src/app/page.tsx` impor lewat `@/features/concerts` |
| `src/app/page.tsx`                                        | Diubah           | Menyusun urutan section halaman `/`                                                   |

## Kondisi

- **Memuat**: Tidak berlaku, data `concerts` dan `faqs` dibaca langsung di Server Component.
- **Kosong**: Jika array `concerts` kosong, section jadwal menampilkan pesan informasi singkat bahwa jadwal belum tersedia.
- **Gagal**: Ditangani oleh `src/app/error.tsx`.
- **Nonaktif**: Kota berstatus `sold-out` (Surabaya) menampilkan badge `"Sold out"` dan tombol `"Tiket Habis"` dalam state `disabled` (tidak dapat dipilih atau difokuskan sebagai link). Item pendukung yang belum memiliki halaman (`Cek Pesanan`, `Syarat & Ketentuan`, `Kebijakan Privasi`) tidak boleh mengarah ke route 404.
- **Berhasil**: Tombol `"Pilih Kota Ini"` mengarah ke `/konser/<slug>`. Tombol `"Beli Tiket"` dan `"Amankan Tiketku"` membawa pengunjung ke bagian `#jadwal`.

## Janggal dan pertanyaan

1. **Stitch MCP berhasil diambil (dengan perbedaan kecil terhadap kode & PRD)**:
   - HTML Stitch desktop & mobile sudah diambil via `stitch/download_file`.
   - Rincian ukuran dari HTML Stitch: navbar tinggi `64px` (mobile) / `72px` (desktop), `max-w-[1200px]`, jarak section `48px` (mobile) / `96px` (desktop), garis pemisah halus antar section (`#222325`), foto hero `200px` (`sm:260px`, `lg:340–380px`), inset highlight tipis pada kartu & tombol (`inset 0 1px 0 0 rgba(255,255,255,0.06)` / `0.6`).
   - **Beda copy FAQ antara Stitch HTML vs `src/features/concerts/data/faqs.ts`**: HTML Stitch menulis jawaban refund (`"Tiket yang sudah lunas tidak dapat di-refund..."`) dan detail usia anak di bawah 13 tahun, sedangkan `faqs.ts` sengaja menulis `"Ketentuan refund masih menunggu keputusan panitia."` sesuai `PRD.md` dan aturan `AGENTS.md` (_jangan mengarang aturan_). Rencana ini mengikuti data `faqs` dari `@/features/concerts`.
   - **Overlay gelap di foto hero**: HTML Stitch memakai scrim gradasi tipis di atas foto hero untuk menjaga keterbacaan pill `"TUR 2026 · 3 KOTA"`, sedangkan `AGENTS.md` melarang gradasi hiasan. Usulan: tidak memakai gradasi penuh dan cukup memakai latar solid/semi-solid dengan `border` pada pill `"TUR 2026 · 3 KOTA"`.
2. **Tautan yang belum punya halaman (`Cek Pesanan`, `Syarat & Ketentuan`, `Kebijakan Privasi`)**:
   - Di Stitch, `Cek Pesanan` ada di navbar & footer, serta `Syarat & Ketentuan` dan `Kebijakan Privasi` ada di footer. Sementara batasan Issue #1 menegaskan _"Cek Pesanan", S&K, dan Kebijakan Privasi belum punya halaman. Jangan buat tautan yang menuju halaman kosong._
   - Sesuai arahanmu, rencana pembuatan ketiga halaman tersebut lewat Stitch MCP sudah disusun terpisah di:
     - [PLAN-cek-pesanan.md](file:///Users/admin/Downloads/code/konser-wali-demo/docs/plan/PLAN-cek-pesanan.md)
     - [PLAN-syarat-ketentuan.md](file:///Users/admin/Downloads/code/konser-wali-demo/docs/plan/PLAN-syarat-ketentuan.md)
     - [PLAN-kebijakan-privasi.md](file:///Users/admin/Downloads/code/konser-wali-demo/docs/plan/PLAN-kebijakan-privasi.md)
   - **Pertanyaan untuk Issue #1**: Selama ketiga halaman itu belum selesai dibuat, apakah item `Cek Pesanan`, `Syarat & Ketentuan`, dan `Kebijakan Privasi` di landing ditampilkan sebagai teks/tombol nonaktif (`"Segera hadir"`) atau disembunyikan dulu — lalu baru diaktifkan sebagai `<Link>` setelah halamannya jadi?
3. **Isi menu mobile (`≡`)**: Di HTML Stitch mobile, tombol hamburger membuka dropdown di bawah header (`#jadwal`, `#tentang`, `#faq`, `Cek Pesanan`).
   - **Usulan**: Tetap memakai `Sheet` (atau dropdown aksesibel dengan `aria-expanded` / fokus terkunci) berisi anchor `Jadwal`, `Tentang Konser`, `FAQ`, plus `Cek Pesanan` (mengikuti keputusan poin 2).
4. **Copy dan angka tambahan di desain**:
   - Desain Stitch menyebut `"TUR 2026 · 3 KOTA"`, `"penampilan pembuka pukul 18.45 WIB"`, `"90 menit penuh"`, `"Parawali Live · WhatsApp Bantuan 0811-2026-9254"`, serta copy `"Checkout < 3 menit tanpa bikin akun"`.
   - Di `src/features/concerts/data/concerts.ts`, baru ada `gateTime: '16.30'` dan `startTime: '20.00'`. Aturan `AGENTS.md` meminta tidak menulis angka baru langsung di halaman.
   - **Pertanyaan**: Apakah copy dan angka dari desain tersebut disetujui untuk disimpan di `src/features/concerts/data/` dan ditampilkan di halaman?
5. **Foto Hero**: Gambar di Stitch memakai foto dengan teks AI `"THE UPBEATS"`. Sesuai `docs/design/README.md`, implementasi akan memakai `/images/panggung.jpg` yang bersih dengan badge `"TUR 2026 · 3 KOTA"` di kiri bawah.
6. **Target tombol `"Beli Tiket"` & `"Amankan Tiketku"`**: Di HTML Stitch keduanya mengarah ke `#jadwal`, agar pengunjung langsung memilih kota.

## Langkah

1. Menunggu persetujuan rencana dan jawaban atas pertanyaan di atas (serta persetujuan pembaruan Issue #1 bila diperlukan).
2. Mengubah status rencana menjadi `DISETUJUI`, lalu menambah komponen `sheet` (`pnpm ui:add sheet`).
3. Menambahkan data statis terstruktur (jika disetujui) dan membangun komponen landing satu per satu mulai dari lebar `390 px` (dan memastikan CTA terlihat di `360 x 740 px`).
4. Memperlebar tata letak untuk breakpoint desktop (`1280 px`).
5. Menyusun komponen di `src/app/page.tsx`.
6. Mengecek tampilan di browser (`360 px`, `390 px`, `1280 px`), navigasi keyboard, lalu menjalankan `pnpm check`, `pnpm build`, dan `pnpm a11y`.
7. Memperbarui status rencana ke `SELESAI`, mengisi bagian Hasil, dan menambah entri di `CHANGELOG.md`.

## Selesai jika

- [x] Urutannya navbar, hero, jadwal, tentang konser, FAQ, footer (plus `PracticeNotice` di bawah)
- [x] Tombol "Amankan Tiketku" terlihat tanpa scroll di layar 360 x 740 px
- [x] Status setiap kota mengikuti data: "Masih ada", "Hampir habis", "Sold out"
- [x] Kota yang habis tidak bisa dipilih
- [x] "Pilih Kota Ini" menuju `/konser/<kota>`
- [x] FAQ bisa dibuka dan ditutup dengan keyboard
- [x] Tidak ada scroll ke samping di 360 px, dan tampilannya sesuai desain di 1280 px
- [x] Tidak ada tautan yang menuju halaman kosong untuk "Cek Pesanan", S&K, dan Kebijakan Privasi
- [x] `pnpm check`, `pnpm build` (via `next build --webpack`), dan `playwright test accessibility` lolos

## Hasil

- **Implementasi**: Halaman landing (`/`) selesai disusun di `src/app/page.tsx` dengan komponen di `src/features/concerts/components/` dan data copy di `src/features/concerts/data/highlights.ts`, serta tambahan `src/components/ui/sheet.tsx` untuk drawer navigasi mobile.
- **Perbedaan dari desain Stitch**:
  - Foto hero memakai `public/images/panggung.jpg` tanpa watermark teks AI serta tanpa overlay scrim gradasi.
  - Jawaban FAQ mengikuti `src/features/concerts/data/faqs.ts` (bukan copy refund/usia karangan di HTML Stitch).
  - Item `Cek Pesanan`, `Syarat & Ketentuan`, dan `Kebijakan Privasi` ditampilkan sebagai teks non-tautan (`<span>`) agar tidak mengarah ke halaman kosong (sesuai batasan Issue #1).
- **Verifikasi**:
  - `pnpm check` (Prettier, ESLint `--max-warnings=0`, TypeScript `next typegen && tsc --noEmit`, Vitest 3 file / 19 tes): **lolos**.
  - `pnpm build` (Turbopack) gagal di environment ini karena koneksi worker loopback `connect EPERM 127.0.0.1:53364`; build produksi diverifikasi lewat `pnpm exec next build --webpack`: **lolos**.
  - `pnpm exec playwright test accessibility`: **4/4 lolos** (`Landing`, `Detail event`, `Pembayaran`, `Berhasil`).
  - Browser & keyboard check via Playwright Chromium (`360×740`, `390×844`, `1280×800`): tidak ada scroll horizontal di `360 px` (`scrollWidth === 360`), CTA `"Amankan Tiketku"` tampil penuh di `360×740` (`top: 460, bottom: 504`), tombol Surabaya `disabled`, link Jakarta/Bandung mengarah ke `/konser/<slug>`, drawer mobile bisa dibuka (`Enter`) dan ditutup (`Escape`), serta FAQ akordeon bisa dibuka/tutup dengan `Enter`/`Space`.
