# Rencana: Success Page (`/berhasil`)

Status: `SELESAI`. Issue: #4

## Tujuan

Pembeli yang pesanannya sudah lunas bisa melihat nomor pesanan, detail konser, dan satu e-ticket ber-QR unik untuk setiap tiket atas namanya. Pembeli juga bisa mencetak atau menyimpan e-ticket sebagai PDF lewat fitur cetak browser, mengunduh file kalender (.ics) dengan tanggal konser yang benar, membagikan info konser ke WhatsApp tanpa QR atau kode tiket, dan membaca panduan hari-H. Pengunjung yang tidak punya pesanan lunas tidak melihat tiket apa pun. Mereka melihat kondisi yang menjelaskan langkah berikutnya.

## Sumber

- PRD: "4. Success Page", "Aturan pesanan", "Kebutuhan non-fungsional", "Style guide dan tone" di `docs/PRD.md`. Tabel kondisi di "3. Payment Page" dipakai untuk bentuk dan teks kartu kondisi (Keputusan 18).
- Desain, diambil lewat Stitch MCP (`list_screens` lalu `download_file`, berhasil):
  - HP (`390×2178`): `projects/17156751329025370758/screens/node_944925672280793229` ("Success Page — Konser Wali"). Disimpan di `docs/design/04-berhasil-hp.html`.
  - Desktop (`1280×1354`): `projects/17156751329025370758/screens/node_8667628068390596426` ("Success Page (Desktop) — Konser Wali"). Disimpan di `docs/design/04-berhasil-desktop.html`.
  - Design system: `assets/canvas_node_node_8462349729380583570`
  - Cadangan gambar: `docs/design/04-berhasil-hp.png`, sudah dicocokkan dengan HTML HP dan isinya sama. Screenshot desktop tidak tersedia dari Stitch (field `screenshot` kosong).
  - Kedua file HTML dirapikan dengan Prettier. Tidak ada gambar base64 di layar ini, jadi tidak ada yang diganti `DATA_URI`. `docs/design/README.md` belum diubah, dan perlu diperbarui saat merge (lihat Berkas bersama).
- Data:
  - `useOrder`, `getOrderSummary`, `countTickets`, tipe `Order` dari `@/features/orders`
  - `getConcert`, tipe `Concert` dari `@/features/concerts`
  - `formatDate`, `formatLongDate` dari `@/lib/format`
  - QR: `QRCodeSVG` dari `qrcode.react` (4.2.0, sudah terpasang)

### Ukuran dari HTML Stitch

| Bagian                              | HP (390)                                                                          | Desktop (1280)                                                                                                           |
| ----------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Header                              | tinggi 64 px, `px-4`, border bawah                                                | tinggi 72 px, `px-8`, maks 1200 px                                                                                       |
| Isi `main`                          | `px-4 py-6`, jarak antarbagian 32 px                                              | `px-8 py-8`, jarak 32 px                                                                                                 |
| Hero                                | rata tengah, `max-w-xl`, jarak 8 px; ikon dalam lingkaran 56 px, border `success` | `max-w-2xl`, judul 32 px                                                                                                 |
| Judul H1                            | 24/30 px, berat 500                                                               | 32/38 px                                                                                                                 |
| Peringatan QR, tiket, aksi, panduan | `max-w-3xl` (768 px), lebar penuh                                                 | `max-w-4xl` (896 px)                                                                                                     |
| Kartu tiket                         | padding 24 px, radius 16 px, 1 kolom, jarak 16 px                                 | 2 kolom, jarak 24 px                                                                                                     |
| QR                                  | 140×140 px di atas kotak putih, padding 16 px, radius 8 px                        | sama                                                                                                                     |
| Tombol aksi                         | "Download E-Ticket" penuh, lalu 2 tombol (1 kolom di bawah `sm`, 2 kolom di `sm`) | 3 kolom sejajar                                                                                                          |
| Panduan hari-H                      | judul 24 px, kartu 1 kolom                                                        | judul 32 px. Desain punya 3 kolom, tetapi hanya satu kartu yang dipakai (Keputusan 4), jadi kartunya selebar `max-w-4xl` |
| Footer                              | Tidak dipakai (Keputusan 12). Hanya `PracticeNotice` dari layout                  | sama                                                                                                                     |

### Pemetaan token

| Desain (Stitch)                  | Token di `globals.css`                                                                                                                                                                                |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `surface` `#040506`              | `bg-background`                                                                                                                                                                                       |
| `surface-card` `#07080a`         | `bg-card`                                                                                                                                                                                             |
| `surface-input` `#111214`        | `bg-secondary` / `bg-muted`                                                                                                                                                                           |
| `on-surface-muted` `#9c9c9d`     | `text-muted-foreground`                                                                                                                                                                               |
| `outline` `#363739`              | `border-border`                                                                                                                                                                                       |
| `outline-subtle` `#222325`       | Tidak ada token. Diganti `Separator` (`bg-border`), tanpa token baru (Keputusan 7)                                                                                                                    |
| `primary` / `on-primary`         | `bg-primary` / `text-primary-foreground` (varian `default` `Button`)                                                                                                                                  |
| `accent` `#ff6363`               | `brand`, hanya untuk titik logo dan border/ikon peringatan QR (Keputusan 6)                                                                                                                           |
| `success` `#59d499`              | `success` (ikon centang hero, badge "Lunas")                                                                                                                                                          |
| Radius kartu 16 px / tombol 8 px | `rounded-xl` (Card) / `rounded-md` (Button)                                                                                                                                                           |
| Inter / Geist Mono               | `font-sans` untuk teks dan rupiah. `font-mono` untuk nomor pesanan dan kode tiket. Tanggal boleh `font-mono` seperti landing, tetapi di kartu tiket tetap `font-sans` mengikuti desain (Keputusan 20) |
| Bayangan inset kartu dan tombol  | Tidak dipakai, sama dengan landing (Keputusan 7)                                                                                                                                                      |
| QR: kotak putih dan modul hitam  | Kotak `bg-foreground`. `bgColor`/`fgColor` QR diisi `var(--foreground)` / `var(--background)`, tanpa hex langsung                                                                                     |

## Komponen

| Elemen di desain                                                                                        | Komponen                                                                                                                                                   | Asal                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tombol "Kembali ke Beranda" (ke `/#jadwal`)                                                             | `Button variant="outline" asChild` + `next/link`                                                                                                           | Sudah ada (`src/components/ui/button.tsx`)                                                                                                                  |
| Tombol "Download E-Ticket" (cetak)                                                                      | `Button` varian `default`                                                                                                                                  | Sudah ada                                                                                                                                                   |
| Tombol "Simpan ke Kalender" dan "Bagikan ke WhatsApp"                                                   | `Button variant="outline"` (yang kedua `asChild` + `<a>`)                                                                                                  | Sudah ada                                                                                                                                                   |
| Kartu tiket dan kartu panduan hari-H                                                                    | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`                                                            | Sudah ada (`card.tsx`)                                                                                                                                      |
| Badge "Lunas" di setiap tiket                                                                           | `Badge variant="success"`                                                                                                                                  | Sudah ada (`badge.tsx`)                                                                                                                                     |
| Garis pemisah di dalam kartu tiket                                                                      | `Separator`                                                                                                                                                | Sudah ada (`separator.tsx`)                                                                                                                                 |
| Peringatan "Jangan pamer QR…"                                                                           | `Alert variant="brand" role="note"` + `AlertDescription`. `role` dikirim lewat prop, tanpa mengubah `alert.tsx`                                            | Sudah ada (`alert.tsx`)                                                                                                                                     |
| Kondisi memuat                                                                                          | `Skeleton`                                                                                                                                                 | Sudah ada (`skeleton.tsx`)                                                                                                                                  |
| Kartu kondisi: tanpa pesanan, menunggu bayar, waktu habis, gagal                                        | `Empty`, `EmptyHeader`, `EmptyMedia`, `EmptyTitle`, `EmptyDescription`, `EmptyContent`                                                                     | Ditambahkan oleh #2 (`src/components/ui/empty.tsx`). Di #4 hanya dipakai setelah rebase (Keputusan 2). Tidak menjalankan `pnpm ui:add empty` di branch ini  |
| Gambar QR                                                                                               | `QRCodeSVG` dari `qrcode.react`                                                                                                                            | Paket sudah terpasang                                                                                                                                       |
| Ikon (centang, panah kiri, perisai, unduh, kalender, bagikan, pintu, tiket, jam, stopwatch, tanda seru) | `CircleCheck`, `ArrowLeft`, `ShieldAlert`, `Download`, `CalendarPlus`, `Share2`, `DoorOpen`, `Ticket`, `Clock`, `Timer`, `CircleAlert` dari `lucide-react` | Sudah terpasang                                                                                                                                             |
| Header: logo "WALI LIVE" + chip nomor pesanan                                                           | `SuccessHeader` di `features/orders`                                                                                                                       | Buat sendiri, per halaman (Keputusan 5). `LandingNavbar` berisi anchor `#jadwal` dan sebagainya yang tidak berlaku di sini                                  |
| Hero konfirmasi (ikon, judul, subjudul, nomor pesanan, tombol kembali)                                  | `SuccessHero`                                                                                                                                              | Buat sendiri (komposisi tata letak)                                                                                                                         |
| Kartu e-ticket (label "TIKET n DARI N", kategori, konser dan tanggal, badge, QR, kode, pemegang)        | `TicketCard`                                                                                                                                               | Buat sendiri, disusun dari `Card`, `Badge`, `Separator`, dan `QRCodeSVG`. Label "TIKET n DARI N" memakai `text-muted-foreground`, bukan coral (Keputusan 6) |
| Daftar e-ticket + judul "E-Ticket Kamu (N Tiket)"                                                       | `TicketList`                                                                                                                                               | Buat sendiri (komposisi grid)                                                                                                                               |
| Baris aksi                                                                                              | `TicketActions` (`'use client'`)                                                                                                                           | Buat sendiri, berisi logika cetak, .ics, dan link WhatsApp                                                                                                  |
| Panduan hari-H                                                                                          | `EventDayGuide`                                                                                                                                            | Buat sendiri (komposisi `Card`). Ikon `DoorOpen` memakai `text-muted-foreground` (Keputusan 6)                                                              |
| Footer satu baris di desain                                                                             | Tidak dibuat                                                                                                                                               | `PracticeNotice` dari layout sudah tampil. `LandingFooter` tidak dipakai (Keputusan 12)                                                                     |
| Kartu kondisi                                                                                           | `OrderStateNotice`                                                                                                                                         | Buat sendiri di atas `Empty`, satu komponen dengan varian `empty`, `waiting`, `expired`, dan `error`                                                        |
| Penyusun halaman                                                                                        | `OrderSuccess` (`'use client'`)                                                                                                                            | Buat sendiri. Membaca `useOrder()`, mencari konser, lalu memilih kondisi                                                                                    |

Tidak ada tombol, badge, atau kartu yang ditulis dari nol. `className` hanya dipakai untuk tata letak (grid, gap, max-width, perataan).

## File

| File                                                                      | Baru atau diubah                                 | Isinya                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/features/orders/tickets.ts`                                          | Baru                                             | `getTickets(order, concert)`: memecah `selection` menjadi daftar tiket (`index`, `total`, `categoryName`, `code`, `holderName`) memakai `getOrderSummary`. `code` = `${order.id}-${n}` dengan `n` mulai dari 1, misalnya `WALI-260614-8921-1` (Keputusan 1). QR berisi string `code` itu                                                                                             |
| `src/features/orders/order-store.ts`                                      | Diubah, disalin byte-identik dari #3             | Hanya ekspor `ORDER_STORAGE_KEY` (Keputusan 2)                                                                                                                                                                                                                                                                                                                                       |
| `src/components/ui/empty.tsx`                                             | Baru di branch ini, disalin byte-identik dari #2 | Komponen `Empty` shadcn                                                                                                                                                                                                                                                                                                                                                              |
| `src/features/orders/calendar.ts`                                         | Baru                                             | `buildCalendarFile(concert, order)` mengembalikan string iCalendar: VCALENDAR/VEVENT, `UID` dari `order.id`, `DTSTART;TZID=Asia/Jakarta` dari `concert.date` + `startTime` (zona ditulis tetap di file ini), tanpa `DTEND`, `SUMMARY` dari `title`, `LOCATION` dari `venue`, dan `DESCRIPTION` menyebut open gate `gateTime`. Tanpa kode tiket (Keputusan 13)                        |
| `src/features/orders/share.ts`                                            | Baru                                             | `buildWhatsAppShareUrl(concert, origin)` mengembalikan `https://wa.me/?text=…` berisi "Aku nonton {title} di {venue.name}, {formatLongDate(date)}. Yuk, ikut!" + `${origin}/konser/<slug>`. `origin` diisi `window.location.origin` di `TicketActions`. Fungsi ini tidak menerima `Order`, jadi secara tipe tidak bisa menyertakan nomor pesanan, kode tiket, atau QR (Keputusan 15) |
| `src/features/orders/data/success-copy.ts`                                | Baru                                             | Teks halaman: judul, subjudul, peringatan QR, dan tombol dari tabel PRD, label desain (Keputusan 3), teks pesan WhatsApp (Keputusan 15), dan teks kartu kondisi (Keputusan 18)                                                                                                                                                                                                       |
| `src/features/orders/components/order-success.tsx`                        | Baru                                             | `'use client'`. `useOrder()` + `getConcert()` lalu memilih kondisi: memuat, kosong, menunggu, waktu habis, gagal, atau berhasil                                                                                                                                                                                                                                                      |
| `src/features/orders/components/success-header.tsx`                       | Baru                                             | Header: logo ke `/` + chip nomor pesanan (`font-mono`, `order.id` apa adanya)                                                                                                                                                                                                                                                                                                        |
| `src/features/orders/components/success-hero.tsx`                         | Baru                                             | Ikon centang, H1, subjudul, nomor pesanan, "Kembali ke Beranda" ke `/#jadwal`                                                                                                                                                                                                                                                                                                        |
| `src/features/orders/components/ticket-list.tsx`                          | Baru                                             | Judul daftar, "1 QR = 1× masuk", dan grid `TicketCard`                                                                                                                                                                                                                                                                                                                               |
| `src/features/orders/components/ticket-card.tsx`                          | Baru                                             | Satu e-ticket. Server-safe, tanpa state. Baris "Pemegang" tidak dirender kalau `holderName` kosong (Keputusan 17). Kelas cetak `print:break-after-page` (Keputusan 14)                                                                                                                                                                                                               |
| `src/features/orders/components/ticket-actions.tsx`                       | Baru                                             | `'use client'`. `window.print()`, unduh .ics lewat `Blob` + `<a download>`, link WhatsApp. Tidak ada pesan tambahan setelah aksi (Keputusan 16)                                                                                                                                                                                                                                      |
| `src/features/orders/components/event-day-guide.tsx`                      | Baru                                             | Satu kartu dari `concert.gateTime` dan `concert.startTime` (Keputusan 4). Datanya berbentuk daftar supaya kartu lain mudah ditambah kalau panitia memutuskan                                                                                                                                                                                                                         |
| `src/features/orders/components/order-state-notice.tsx`                   | Baru                                             | Kartu kondisi `empty`, `waiting`, `expired`, dan `error` di atas `Empty`                                                                                                                                                                                                                                                                                                             |
| `src/features/orders/components/qr-warning.tsx`                           | Baru                                             | Peringatan QR (`Alert` `brand`, `role="note"`)                                                                                                                                                                                                                                                                                                                                       |
| `src/features/orders/success.test.ts`                                     | Baru                                             | Unit test `getTickets`, `buildCalendarFile`, `buildWhatsAppShareUrl`                                                                                                                                                                                                                                                                                                                 |
| `src/features/orders/components/order-success.test.tsx`                   | Baru                                             | Tes komponen (Testing Library + jsdom) untuk setiap state dummy                                                                                                                                                                                                                                                                                                                      |
| `src/features/orders/index.ts`                                            | Diubah                                           | Baris ekspor `ORDER_STORAGE_KEY` yang sama dengan #3, ditambah ekspor `OrderSuccess` dan `SuccessHeader`                                                                                                                                                                                                                                                                             |
| `src/app/berhasil/page.tsx`                                               | Diubah                                           | Server Component: `metadata` (judul "Tiketmu aman") dan menyusun `SuccessHeader` (client, membaca `useOrder` untuk chip nomor pesanan) + `<OrderSuccess />` di dalam `<main id="konten">`. Tanpa footer (Keputusan 12)                                                                                                                                                               |
| `tests/e2e/berhasil.spec.ts`                                              | Baru                                             | Tes browser untuk setiap state dummy memakai fixture bersama `tests/e2e/fixtures/order.ts` (milik #3)                                                                                                                                                                                                                                                                                |
| `tests/e2e/fixtures/order.ts`                                             | Baru di branch ini, disalin byte-identik dari #3 | Milik #3, tidak diubah. State yang belum ada (lunas 4 tiket, lunas Bandung) dicakup Vitest atas persetujuan coordinator                                                                                                                                                                                                                                                              |
| `tests/e2e/berhasil-aksesibilitas.spec.ts`                                | Baru                                             | Cek axe `/berhasil` untuk state `lunas`, `aktif`, `habis`, `kota-tidak-ada` di 390 dan 1280 px. Dibuat sebagai file baru (bukan mengubah `aksesibilitas.spec.ts` bersama) supaya tidak ada konflik saat rebase. Namanya cocok dengan filter `pnpm a11y`                                                                                                                              |
| `CHANGELOG.md`                                                            | Diubah                                           | Satu baris untuk issue #4                                                                                                                                                                                                                                                                                                                                                            |
| `src/app/globals.css`                                                     | Diubah                                           | Satu blok `@media print` yang menimpa `--background`, `--foreground`, `--card`, `--muted-foreground`, dan `--border` ke warna terang. Satu-satunya perubahan `globals.css` yang disetujui (Keputusan 14)                                                                                                                                                                             |
| `docs/design/04-berhasil-hp.html`, `docs/design/04-berhasil-desktop.html` | Baru (sudah dibuat di tahap rencana)             | HTML Stitch sebagai data desain (Keputusan 8)                                                                                                                                                                                                                                                                                                                                        |
| `docs/plan/PLAN-berhasil.md`                                              | Diubah                                           | Status dan Hasil                                                                                                                                                                                                                                                                                                                                                                     |

Komponen `src/features/orders/components/*` berada di fitur `orders` karena semua isinya bergantung pada pesanan. Data konser diambil lewat `@/features/concerts`, sama seperti `rules.ts`. Branch ini tidak mengubah `src/features/orders/order-store.ts`. `ORDER_STORAGE_KEY` diekspor oleh #3 (Keputusan 2).

### Berkas bersama

| Berkas                                                     | Pemilik perubahan | Yang dilakukan #4                                                                                                                                                     |
| ---------------------------------------------------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/ui/empty.tsx`                              | #2                | Disalin byte-identik dari worktree #2                                                                                                                                 |
| `src/features/orders/order-store.ts` (`ORDER_STORAGE_KEY`) | #3                | Disalin byte-identik dari worktree #3                                                                                                                                 |
| `src/features/orders/index.ts`                             | #3, lalu #4       | Menambah ekspor `OrderSuccess`. Konflik diselesaikan saat rebase                                                                                                      |
| `tests/e2e/fixtures/order.ts`                              | #3                | Disalin byte-identik dari worktree #3, tidak diubah                                                                                                                   |
| `tests/e2e/aksesibilitas.spec.ts`                          | Bersama           | Tidak diubah. Cek axe `/berhasil` dengan pesanan ada di `berhasil-aksesibilitas.spec.ts`                                                                              |
| `CHANGELOG.md`                                             | Bersama           | Satu baris. Konflik diselesaikan saat rebase                                                                                                                          |
| `docs/design/README.md`                                    | Bersama           | Tidak diubah di branch ini. Saat merge, baris "Berhasil" perlu diperbarui: desktop tersedia sebagai `04-berhasil-desktop.html`, HTML HP sebagai `04-berhasil-hp.html` |
| `src/app/globals.css`                                      | Bersama           | Hanya satu blok `@media print` (Keputusan 14). Token lain tidak diubah. Konflik diselesaikan saat rebase                                                              |

## Kondisi

`useOrder()` mengembalikan `undefined` sebelum `sessionStorage` dibaca (server dan hidrasi pertama), `null` kalau tidak ada pesanan, atau `Order` dengan `status` `waiting` atau `paid`.

| Kondisi                                 | Kapan                                                                                                                                                                                                                                        | Yang dilihat pengguna                                                                                                                                                                                                                                                                                                                   |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Memuat**                              | `order === undefined` (render server dan sebelum hidrasi)                                                                                                                                                                                    | `Skeleton` seukuran hero dan satu kartu tiket. Tidak ada nomor pesanan, nama, atau QR di HTML server. Header tampil tanpa chip nomor pesanan.                                                                                                                                                                                           |
| **Kosong** (tanpa pesanan)              | `order === null`, termasuk data rusak yang dibuang `readOrder()`                                                                                                                                                                             | Kartu `Empty`: ikon tiket, "Belum ada pesanan.", "Pilih kota dan tiketmu dulu, ya.", tombol "Lihat Jadwal" ke `/#jadwal`. Tidak ada tiket, QR, atau tombol aksi.                                                                                                                                                                        |
| **Belum lunas** (menunggu bayar)        | `status === 'waiting'` dan `Date.now() < holdUntil`                                                                                                                                                                                          | Kartu `Empty`: ikon jam, "Lagi nunggu pembayaranmu." dan tombol "Lanjut Bayar" ke `/pembayaran`, tanpa kalimat penjelasan (Keputusan 21). Tiket tidak tampil.                                                                                                                                                                           |
| **Waktu habis**                         | `status === 'waiting'` dan `holdUntil` sudah lewat                                                                                                                                                                                           | Kartu `Empty`: ikon stopwatch, "Waktunya habis.", "Pilih tiket lagi, ya.", tombol "Pilih Tiket Lagi" ke `/konser/<slug>`. Tiket tidak tampil.                                                                                                                                                                                           |
| **Gagal**                               | Pesanan lunas tetapi `getConcert(order.concertSlug)` tidak ketemu, atau `getTickets` menghasilkan 0 tiket (misalnya kategorinya tidak ada atau habis). Error tak terduga (misalnya `sessionStorage` diblokir) ditangani `src/app/error.tsx`. | Kartu `Empty`: ikon tanda seru warna `destructive`, "Tiketmu belum bisa ditampilkan.", "Coba buka lagi dari email e-ticket, ya.", tombol "Lihat Jadwal" ke `/#jadwal`. Tanpa tiket.                                                                                                                                                     |
| **Nonaktif**                            | Tidak ada tombol yang perlu dinonaktifkan di kondisi berhasil: cetak, .ics, dan WhatsApp selalu bisa dipakai. Di kondisi lain tombol aksi tidak dirender sama sekali, bukan dinonaktifkan, supaya tidak ada tiket yang bisa dicetak.         | —                                                                                                                                                                                                                                                                                                                                       |
| **Berhasil**                            | `status === 'paid'` dan konser ketemu                                                                                                                                                                                                        | Header + chip `order.id` (tanpa tombol salin), hero, peringatan QR **sebelum** kartu tiket pertama, N kartu tiket dengan kode `${order.id}-${n}` dan QR yang berbeda-beda, tombol aksi, panduan hari-H (satu kartu: open gate dan jam mulai), lalu `PracticeNotice` dari layout.                                                        |
| Tidak digambar: lunas tanpa `buyerName` | `buyerName` di skema bersifat opsional                                                                                                                                                                                                       | Tiket tetap tampil, baris "Pemegang" disembunyikan (Keputusan 17).                                                                                                                                                                                                                                                                      |
| Tidak digambar: hasil aksi              | Setelah .ics diunduh, atau saat dialog cetak dibuka                                                                                                                                                                                          | Tidak ada pesan tambahan. Umpan baliknya dari browser (unduhan dan dialog cetak) (Keputusan 16).                                                                                                                                                                                                                                        |
| Tidak digambar: tampilan cetak          | `@media print`                                                                                                                                                                                                                               | Token ditimpa ke warna terang lewat blok `@media print` di `globals.css`. Header, tombol aksi, "Kembali ke Beranda", panduan hari-H, dan `PracticeNotice` disembunyikan dengan `print:hidden`. Peringatan QR ikut dicetak di atas tiket pertama, dan setiap tiket dicetak di halaman sendiri (`print:break-after-page`) (Keputusan 14). |

Aksesibilitas:

- Urutan heading: H1 "Yeay, tiketmu aman!", H2 "E-Ticket Kamu (N Tiket)", H3 per tiket, H2 "Panduan hari-H", H3 kartu panduan.
- QR memakai `role="img"` dan `aria-label` "QR tiket n dari N, kode <kode>". Kodenya juga tertulis sebagai teks.
- Peringatan QR memakai `role="note"`, bukan `role="alert"`, supaya tidak dibacakan paksa saat halaman dibuka.
- Status "Lunas" ditulis dengan teks, tidak hanya dengan warna. Ikon dekoratif memakai `aria-hidden`.
- Link WhatsApp yang membuka tab baru diberi keterangan "(buka di tab baru)" untuk pembaca layar.
- Semua tombol dan link minimal 44 px (`Button` `size="default"` = `h-11`, logo `min-h-11`). Fokus memakai `focus-visible:ring` bawaan komponen.
- Pergantian kondisi dari memuat ke isi tidak memindahkan fokus. Kartu kondisi tidak memakai `role="alert"` karena tampil saat halaman dibuka.
- Kontras dari token: `muted-foreground` di atas `card` sekitar 7,3:1, `brand` di atas `card` sekitar 6,9:1, `success` di atas `secondary` sekitar 10:1, teks tombol utama sekitar 7,7:1. Semua di atas 4,5:1. Kontras garis tepi kontrol (sekitar 1,7:1) dicatat sebagai temuan untuk issue terpisah (Keputusan 7).

## Janggal dan pertanyaan

Tidak ada pertanyaan terbuka.

### Temuan di luar issue ini

- Kontras garis tepi kontrol (`--border` `#363739` di atas latar gelap) sekitar 1,7:1. Dicatat untuk issue terpisah, dan `globals.css` tidak diubah karenanya (Keputusan 7).
- Format nomor pesanan dari `createOrder` (`WALI-260614-8921`) berbeda dengan contoh di `docs/API.md` (`WALI-8921`). Halaman ini menampilkan `order.id` apa adanya (Keputusan 1).
- `docs/design/README.md` perlu diperbarui saat merge: baris "Berhasil" menyebut `04-berhasil-hp.html` dan `04-berhasil-desktop.html` (Keputusan 8).

## Keputusan (2026-12-21)

1. **Kode tiket dan QR** (menjawab pertanyaan lama 2, A12): kode tiket `${order.id}-${n}`, misalnya `WALI-260614-8921-1`, tanpa singkatan kota baru di data. QR berisi string kode itu. Halaman menampilkan `order.id` apa adanya. Perbedaan format `order.id` (`WALI-260614-8921`) dengan contoh `docs/API.md` (`WALI-8921`) dicatat sebagai temuan di luar issue ini.
2. **Storage key, fixture, dan urutan merge** (menjawab pertanyaan lama 15 dan 16, A1, A2, A4): `ORDER_STORAGE_KEY` diekspor oleh #3 dari `order-store.ts` dan `@/features/orders`. Fixture Playwright bersama ada di `tests/e2e/fixtures/order.ts` milik #3, dan #4 memakainya ulang tanpa membuat versi lain. Pembuat data dummy hanya ada di `tests/`. Urutan merge #2, #3, lalu #4. Branch ini di-rebase ke hasil merge sebelumnya, dan konflik berkas bersama diselesaikan saat itu. Komponen `empty` ditambahkan oleh #2 dan dipakai di sini setelah rebase.
3. **Teks dari desain** (menjawab pertanyaan lama 6, A8): label yang hanya menamai hal di PRD dipakai dan disimpan di `src/features/orders/data/success-copy.ts`, yaitu "Kembali ke Beranda", "No. Pesanan:", "E-Ticket Kamu (N Tiket)", "1 QR = 1× masuk", "TIKET n DARI N", "Pemegang", "Lunas", "Panduan hari-H", "Simpan ke Kalender", "Bagikan ke WhatsApp". "E-ticket juga udah meluncur ke emailmu." tetap dipakai karena berasal dari PRD (menjawab pertanyaan lama 14).
4. **Panduan hari-H** (menjawab pertanyaan lama 4, A8): hanya memakai `gateTime` dan `startTime` dari data. Aturan kartu identitas (KTP, SIM, kartu pelajar) dan kartu "Tukar gelang" jam 14.00 tidak ditampilkan sampai panitia memutuskan.
5. **Header** (menjawab sebagian pertanyaan lama 7, A5): `SuccessHeader` dibuat di `features/orders`, bukan di `components/shared`. Footer dijawab di Keputusan 12.
6. **Coral** (menjawab pertanyaan lama 12, A6): `brand` hanya untuk titik logo dan peringatan QR. Label "TIKET n DARI N" dan ikon panduan memakai `text-muted-foreground`.
7. **Garis dan bayangan** (menjawab pertanyaan lama 13, A7): `outline-subtle` diganti `Separator`/`border-border`, tanpa token baru. Bayangan inset dilewati. Kontras garis tepi kontrol (sekitar 1,7:1) dicatat sebagai temuan untuk issue terpisah, dan `globals.css` tidak diubah karenanya.
8. **HTML desain** (menjawab pertanyaan lama 1, A13): disimpan di `docs/design/04-berhasil-hp.html` dan `docs/design/04-berhasil-desktop.html`, dirapikan dengan Prettier. `docs/design/README.md` tidak diubah di branch ini dan diperbarui saat merge.
9. **Tujuan tombol** (A11): "Kembali ke Beranda" dan "Lihat Jadwal" menuju `/#jadwal`.
10. **Peringatan QR** (menjawab pertanyaan lama 9): `Alert` varian `brand` dengan `role="note"` lewat prop.
11. **Cek manual** (A3): memakai cuplikan DevTools (`sessionStorage.setItem` dari fixture). Tidak ada query `?demo=`, flag, atau route dummy di aplikasi.
12. **Footer** (menjawab pertanyaan 1, K1): halaman ini tidak punya footer. Cukup `PracticeNotice` dari layout, dan `LandingFooter` tidak dipakai.
13. **File .ics** (menjawab pertanyaan 2): `DTSTART` dari `startTime` dengan zona `Asia/Jakarta` yang ditulis tetap di `calendar.ts`, tanpa `DTEND`, dan jam open gate disebut di `DESCRIPTION`.
14. **Cetak** (menjawab pertanyaan 3): satu blok `@media print` di `globals.css` yang menimpa variabel token ke warna terang, satu tiket per halaman, peringatan QR ikut dicetak, dan panduan hari-H tidak ikut. Ini satu-satunya perubahan `globals.css` yang disetujui.
15. **Pesan WhatsApp** (menjawab pertanyaan 4): "Aku nonton {title} di {venue.name}, {formatLongDate(date)}. Yuk, ikut!" + `${window.location.origin}/konser/<slug>`, tanpa nomor pesanan, kode tiket, atau QR.
16. **Umpan balik setelah aksi** (menjawab pertanyaan 5): tidak ada pesan tambahan.
17. **Pemegang tanpa nama** (menjawab pertanyaan 6): baris "Pemegang" disembunyikan kalau `buyerName` kosong, dan tiket tetap tampil.
18. **Teks kondisi selain lunas** (menjawab pertanyaan 7): kosong, menunggu (tombol "Lanjut Bayar"), dan waktu habis memakai teks tabel kondisi Payment Page. Gagal memakai "Tiketmu belum bisa ditampilkan." / "Coba buka lagi dari email e-ticket, ya." + tombol "Lihat Jadwal". Kondisi menunggu diubah oleh Keputusan 21.
19. **Tombol salin nomor pesanan** (menjawab pertanyaan 8): tidak dibuat.
20. **Huruf** (K2): rupiah memakai Inter. Tanggal boleh mono seperti landing. Nomor pesanan dan kode tiket tetap mono. Halaman ini tidak menampilkan harga.
21. **Kondisi menunggu pembayaran** (keputusan pemilik projek saat "lanjut implementasi", mengubah Keputusan 18): kalimat "Halaman ini update sendiri, kok." dihapus. Kondisi ini hanya berisi judul "Lagi nunggu pembayaranmu." dan tombol "Lanjut Bayar". Alasannya, `useOrder` hanya berubah kalau pesanan disimpan di tab yang sama, dan di `/berhasil` tidak ada yang menyimpan.

## Pengujian dengan data dan state dummy

Tujuannya: `/berhasil` bisa diuji tanpa melewati `/konser/<slug>` dan `/pembayaran`.

### Sumber data dummy

Semua state dibuat dengan fungsi yang sudah ada di `src/features/orders` (`createOrder`, `payOrder`) dan data dari `concerts`. Tidak ada angka atau nama konser baru. Satu-satunya nilai yang dikarang adalah nama pembeli, diambil dari desain dan tes yang sudah ada (`'Rangga Pratama'` di `orders.test.ts`). Pembuat data dummy hanya ada di `tests/` dan file `*.test.*` (Keputusan 2).

| Id state          | Cara membuat                                                                             | Untuk menguji                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `paid-1`          | `createOrder(jakarta, { festival: 1 })` lalu `payOrder('Rangga Pratama', { delay: 1 })`  | Lunas 1 tiket: "TIKET 1 DARI 1", kode `…-1`, satu QR                              |
| `paid-2`          | `createOrder(jakarta, { festival: 2 })` lalu bayar                                       | Sama dengan desain. Kode `…-1` dan `…-2`, dua QR berbeda                          |
| `paid-4-mixed`    | `createOrder(jakarta, { festival: 3, 'tribun-vip': 1 })` lalu bayar                      | Batas `MAX_TICKETS`, dua kategori, empat kode unik, grid desktop                  |
| `paid-bandung`    | `createOrder(bandung, { festival: 1 })` lalu bayar                                       | Tanggal .ics dan teks WhatsApp mengikuti konser lain (28 Jun 2026), bukan Jakarta |
| `paid-no-name`    | Pesanan lunas tanpa `buyerName`, ditulis langsung dengan `ORDER_STORAGE_KEY`             | Baris "Pemegang" tidak ada, tiket tetap tampil (Keputusan 17)                     |
| `none`            | `sessionStorage.clear()`                                                                 | Kosong                                                                            |
| `corrupt`         | Teks rusak di `ORDER_STORAGE_KEY`                                                        | `readOrder()` membuangnya, lalu tampil kondisi kosong                             |
| `waiting`         | `createOrder(jakarta, { festival: 2 })` tanpa bayar                                      | Belum lunas: tiket dan QR **tidak ada** di DOM                                    |
| `expired`         | `createOrder(jakarta, { festival: 2 }, Date.now() - 16 * 60_000)`                        | Waktu habis: tiket tidak ada                                                      |
| `unknown-concert` | Pesanan lunas dengan `concertSlug: 'medan'`, ditulis langsung dengan `ORDER_STORAGE_KEY` | Gagal                                                                             |

### Lapis pengujian

1. **Unit test (Vitest, `src/features/orders/success.test.ts`)** untuk fungsi murni:
   - `getTickets` untuk `paid-1`, `paid-2`, dan `paid-4-mixed`: jumlah tiket sama dengan `countTickets(selection)`, `code` sama dengan `${order.id}-${n}`, semuanya unik (`new Set(codes).size === n`), dan nama pemegang sama dengan `buyerName`.
   - `buildCalendarFile`: berisi `DTSTART;TZID=Asia/Jakarta:20260614T200000` (Jakarta) dan `…:20260628T200000` (Bandung) dari `startTime`, tidak berisi `DTEND`, `DESCRIPTION` menyebut open gate 16.30 dari `gateTime`, `LOCATION` berisi nama venue, dan tidak berisi kode tiket.
   - `buildWhatsAppShareUrl`: hasil `decodeURIComponent` sama dengan teks yang disetujui + `${origin}/konser/<slug>`, tidak berisi kode tiket mana pun dari `getTickets`, tidak berisi `order.id`, dan tidak berisi kata "QR".
2. **Tes komponen (Vitest + Testing Library, `order-success.test.tsx`)**: setiap tes mengisi `sessionStorage` lewat `createOrder`/`payOrder` (atau langsung dengan `ORDER_STORAGE_KEY` untuk `paid-no-name`, `corrupt`, dan `unknown-concert`), lalu me-render `<OrderSuccess />`. Isi yang dicek: teks setiap kondisi sesuai Keputusan 18, baris "Pemegang" tidak ada untuk `paid-no-name`, `queryAllByRole('img', { name: /QR tiket/ })` berjumlah 0 untuk `none`, `corrupt`, `waiting`, `expired`, dan `unknown-concert`, peringatan QR muncul sebelum QR pertama (`compareDocumentPosition`), serta `aria-label` QR berbeda-beda.
3. **E2E (Playwright, `tests/e2e/berhasil.spec.ts`)** memakai fixture bersama `tests/e2e/fixtures/order.ts` dari #3:
   - Fixture menyuntikkan `Order` dengan `page.addInitScript` ke `sessionStorage` memakai `ORDER_STORAGE_KEY`, sebelum `page.goto('/berhasil')`. `holdUntil` untuk `waiting` dihitung dari `Date.now()` di dalam init script supaya belum kedaluwarsa. State yang belum disediakan fixture ditambahkan ke file fixture yang sama setelah rebase.
   - Cek per state: teks dan jumlah tiket, kode `${order.id}-${n}`, QR berbeda (membandingkan `innerHTML` setiap `svg`), dan urutan peringatan sebelum QR pertama.
   - .ics: `page.waitForEvent('download')`, lalu isi file dibaca dan `DTSTART;TZID=Asia/Jakarta` dicek. Tidak ada toast atau teks baru setelah klik.
   - WhatsApp: `href` link di-decode, lalu dicek tidak berisi kode tiket atau nomor pesanan. Link tidak diklik supaya tidak keluar ke wa.me.
   - Cetak: `page.evaluate` mengganti `window.print` dengan penghitung untuk memastikan tombol memanggilnya. `page.emulateMedia({ media: 'print' })` + screenshot untuk memastikan header, tombol, panduan hari-H, dan `PracticeNotice` tersembunyi, peringatan QR dan QR tetap terlihat, dan teks gelap di atas latar terang. `page.pdf()` (Chromium) dipakai untuk memastikan jumlah halaman sama dengan jumlah tiket.
   - Lebar 360, 390, dan 1280 px: `document.documentElement.scrollWidth <= innerWidth`.
   - Axe: `aksesibilitas.spec.ts` (tanpa pesanan, sudah ada) dan `berhasil-aksesibilitas.spec.ts` (state `lunas`, `aktif`, `habis`, `kota-tidak-ada`, di 390 dan 1280 px).
   - Perbedaan dari tabel state di atas (disetujui coordinator): e2e hanya memakai state yang ada di fixture #3, yaitu `lunas`, `lunas-satu`, `lunas-campuran`, `lunas-tanpa-nama`, `aktif`, `habis`, `kota-tidak-ada`, dan `seedRawOrder` untuk data rusak. Fixture tidak diubah. `paid-4-mixed` dan `paid-bandung` dicakup Vitest di `src/features/orders/success.test.ts` (kode unik 4 tiket, .ics dan WhatsApp Bandung) dan `src/features/orders/components/order-success.test.tsx` (render 4 tiket dua kategori, link WhatsApp Bandung). `unknown-concert` di e2e memakai `kota-tidak-ada` (status menunggu, konser `medan`), yang juga masuk kondisi gagal.
4. **Cek manual di browser (`pnpm dev`)**: buka `/berhasil`, tempel cuplikan `sessionStorage.setItem(...)` dari fixture di DevTools Console, lalu muat ulang (Keputusan 11). Setelah rebase ke hasil #3, alur aslinya dari `/pembayaran` juga dicoba sekali.

### Supaya tidak bocor ke produksi

- Tidak ada query param, route, tombol, atau flag di kode aplikasi yang mengisi pesanan dummy. Semua pembuat data dummy ada di `tests/` dan `*.test.ts(x)`, yang tidak diimpor oleh `src/app` dan tidak ikut di bundle Next.
- `ORDER_STORAGE_KEY` (dari #3) tidak membuka jalan baru, karena pengguna yang bisa membuka DevTools memang sudah bisa menulis ke `sessionStorage`-nya sendiri.
- Setelah `pnpm build`, dicek dengan `grep -r "Rangga Pratama\|unknown-concert" .next/static` bahwa data fixture tidak ada di bundle.
- Catatan: seluruh "pembayaran" di projek ini memang simulasi di `sessionStorage` (`order-store.ts`), dan `PracticeNotice` tetap tampil.

## Langkah

1. Rencana sudah `DISETUJUI`. Tunggu perintah "lanjut implementasi" dari coordinator.
2. Tulis fungsi murni `tickets.ts`, `calendar.ts`, `share.ts` + `success.test.ts`. Jalankan `pnpm test`. Langkah ini tidak bergantung pada #2 dan #3.
3. Susun kondisi berhasil di 390 px, satu bagian demi satu bagian, dan bandingkan dengan `04-berhasil-hp.png` dan `04-berhasil-hp.html` setiap selesai satu bagian:
   1. `SuccessHeader` + `SuccessHero`
   2. Peringatan QR (`Alert` `brand`, `role="note"`)
   3. `TicketCard` + `TicketList` (`paid-2`, `paid-1`, `paid-4-mixed`)
   4. `TicketActions`: cetak, .ics, WhatsApp
   5. `EventDayGuide`, tanpa footer (Keputusan 12)
4. Lebarkan ke desktop (`md`): tiket 2 kolom, aksi 3 kolom, `max-w-4xl`, header 72 px. Bandingkan dengan `04-berhasil-desktop.html`.
5. Tambah blok `@media print` di `globals.css` dan kelas `print:` untuk tata letak cetak (Keputusan 14), lalu cek pratinjau cetak Chrome dengan `paid-2` dan `paid-4-mixed`.
6. Setelah #2 dan #3 di-merge (Keputusan 2): rebase branch ini ke `main` terbaru, lalu selesaikan konflik di `src/features/orders/index.ts`, `src/app/globals.css`, `tests/e2e/aksesibilitas.spec.ts`, dan `CHANGELOG.md`. Pastikan `src/components/ui/empty.tsx`, `ORDER_STORAGE_KEY`, dan `tests/e2e/fixtures/order.ts` sudah ada, dan bahwa `/pembayaran` mengarahkan pesanan lunas ke `/berhasil`.
7. Kondisi memuat, kosong, belum lunas, waktu habis, dan gagal (`OrderStateNotice` di atas `Empty`) + `order-success.test.tsx`.
8. `src/app/berhasil/page.tsx` menyusun halaman, dan `index.ts` mengekspor `OrderSuccess`.
9. `tests/e2e/berhasil.spec.ts` memakai fixture bersama tanpa mengubahnya, ditambah `tests/e2e/berhasil-aksesibilitas.spec.ts`.
10. Cek di browser pada 360, 390, dan 1280 px untuk setiap state dummy: urutan, teks, jarak, tidak ada scroll ke samping di 360 px, lalu coba semua tombol hanya dengan keyboard (Tab, Enter, Space) dan pastikan fokusnya terlihat.
11. Jalankan `pnpm check`, `pnpm build`, `pnpm a11y`, `pnpm test:e2e`, dan `grep` bundle produksi (lihat Pengujian).
12. Isi Hasil, ubah status menjadi `SELESAI`, tambah satu baris di `CHANGELOG.md`, dan catat di Hasil bahwa `docs/design/README.md` perlu diperbarui untuk `04-berhasil-hp.html` dan `04-berhasil-desktop.html`.

## Selesai jika

- [x] Nomor pesanan, konser, dan nama pemegang sesuai pesanan
- [x] Setiap tiket punya QR dan kode yang berbeda (`${order.id}-${n}`)
- [x] "Simpan ke Kalender" mengunduh file kalender dengan tanggal yang benar
- [x] "Bagikan ke WhatsApp" tidak menyertakan QR atau kode tiket
- [x] Peringatan untuk tidak memamerkan QR terlihat sebelum QR pertama
- [x] Tanpa pesanan yang lunas, halaman tidak menampilkan tiket
- [x] "Download E-Ticket" membuka dialog cetak browser. Hasil cetaknya terbaca (teks gelap di kertas terang), satu tiket per halaman, peringatan QR ikut, dan tombol serta panduan hari-H tidak ikut
- [x] File .ics memakai `startTime` dengan zona `Asia/Jakarta`, tanpa `DTEND`, dan menyebut open gate di `DESCRIPTION`
- [x] Pesan WhatsApp sesuai teks yang disetujui dan tidak berisi nomor pesanan
- [x] Tidak ada footer selain `PracticeNotice`, dan tidak ada pesan tambahan setelah aksi
- [x] Baris "Pemegang" hilang kalau `buyerName` kosong, dan tiket tetap tampil
- [x] Panduan hari-H hanya berisi open gate dan jam mulai dari data, tanpa aturan identitas atau jam tukar gelang
- [x] Coral hanya dipakai untuk titik logo dan peringatan QR
- [x] Kondisi memuat, kosong, belum lunas, waktu habis, dan gagal tampil dengan teks dari Keputusan 18
- [x] Tidak ada pembuat data dummy, query, flag, atau route dummy di `src/`
- [x] Tidak ada scroll ke samping di 360 px, dan tampilannya sesuai desain di 390 dan 1280 px
- [x] Semua aksi bisa dipakai dengan keyboard, fokus terlihat, dan area sentuh minimal 44 px
- [x] `pnpm check`, `pnpm build`, dan `pnpm a11y` lolos

## Hasil

Dikerjakan 2026-12-21. Di-merge ke `main` lokal 2026-12-21 dengan urutan #2, #3, #4 (A4). Setelah rebase dan merge, `pnpm check`, `pnpm build`, dan seluruh `pnpm test:e2e` (termasuk `aksesibilitas`) lolos lagi di #3 dan #4, dan alur detail → pembayaran → berhasil dicoba di Chromium pada 390 dan 1280 px. Rebase berkonflik di `CHANGELOG.md` dan `src/features/orders/index.ts` (keduanya hanya tambahan baris). Setelah rebase: Vitest 68 tes dan e2e 65 tes lolos.

### Yang dibuat

- **Fungsi murni** (`src/features/orders`): `tickets.ts` (kode `${order.id}-${n}`), `calendar.ts` (`DTSTART;TZID=Asia/Jakarta` dari `startTime`, tanpa `DTEND`, open gate di `DESCRIPTION`), `share.ts` (link wa.me berisi teks yang disetujui + `/konser/<slug>`), dan `data/success-copy.ts` (semua teks).
- **Komponen** (`src/features/orders/components`): `SuccessHeader`, `SuccessHero`, `QrWarning`, `TicketList`, `TicketCard`, `TicketActions`, `EventDayGuide`, `OrderStateNotice`, dan `OrderSuccess` (memilih kondisi lewat `getSuccessView`).
- **Halaman**: `src/app/berhasil/page.tsx`.
- **Cetak**: satu blok `@media print` di `globals.css`, ditambah kelas `print:` untuk tata letak.
- **Berkas bersama** (disalin, tidak ditulis ulang): `src/components/ui/empty.tsx` dari #2, `src/features/orders/order-store.ts` dan `tests/e2e/fixtures/order.ts` dari #3, dan baris ekspor `ORDER_STORAGE_KEY` di `src/features/orders/index.ts`.
- **Tes**: `success.test.ts` (12 tes), `components/order-success.test.tsx` (12 tes), `tests/e2e/berhasil.spec.ts` (22 tes), dan `tests/e2e/berhasil-aksesibilitas.spec.ts` (8 tes).

### Cek yang dijalankan

- `pnpm check`: lolos (Prettier, ESLint `--max-warnings=0`, typecheck, Vitest 5 file / 44 tes).
- `pnpm build`: lolos. `/berhasil` diprerender statis. HTML-nya hanya berisi kondisi memuat (`aria-busy`, teks "Memuat tiketmu…" untuk pembaca layar), tanpa QR.
- `pnpm a11y` (dengan kunci Playwright): lolos, 12/12 (4 halaman + 8 kondisi `/berhasil`).
- `pnpm exec playwright test berhasil` (dengan kunci): lolos, 30/30. Isinya:
  - unduhan .ics
  - href WhatsApp
  - `window.print` dipanggil
  - `emulateMedia('print')` (latar putih, teks gelap)
  - `page.pdf()` berisi 2 halaman untuk 2 tiket
  - jalan Tab
  - tidak ada scroll ke samping di 360, 390, dan 1280 px
  - semua kondisi
- Cek kebocoran: `grep` "Rangga Pratama", "lunas-tanpa-nama", "kota-tidak-ada", dan "buildTestOrder" di `.next/static` dan `.next/server` tidak menemukan apa pun.
- Browser (Chromium lewat Playwright, `pnpm dev --port 3104`, lalu `pnpm start --port 3104`):
  - Screenshot penuh untuk lunas (360, 390, 1280 px), kosong, menunggu, waktu habis, dan gagal (390 dan 1280 px), ditambah tampilan cetak 390 px. Dibandingkan dengan `04-berhasil-hp.png` dan HTML desktop Stitch dari atas ke bawah. Urutan, teks, dan jarak sesuai, kecuali perbedaan di bawah. `scrollWidth - innerWidth = 0` di semua lebar.
  - Keyboard: Tab di setiap kondisi melewati "Lewati ke konten", logo, lalu tombol kondisi (atau "Kembali ke Beranda", "Download E-Ticket", "Simpan ke Kalender", "Bagikan ke WhatsApp"). Semua elemen fokus punya cincin `focus-visible`. Cincin pada tombol utama dicek dengan screenshot zoom: halo abu 3 px terlihat, dan tinggi tombol 44 px.
- Dev server dan server start di port 3104 sudah dimatikan.

### Perbedaan dari desain

- Teks peringatan QR memakai `AlertDescription` (abu `muted-foreground`, kontras sekitar 7,3:1), sedangkan desain putih. Warna komponen tidak dicat ulang.
- Garis di dalam kartu tiket memakai `Separator` (`#363739`, Keputusan 7) dan dibuat menjorok 24 px seperti desain.
- Ikon centang hero memakai `CircleCheck` lucide yang diisi `success`. Desain memakai Material Symbols.
- Panduan hari-H hanya satu kartu selebar konten (Keputusan 4). Desain punya tiga kartu.
- Footer satu baris tidak dibuat (Keputusan 12). Yang tampil hanya `PracticeNotice`.
- Tidak ada teks umpan balik setelah aksi (Keputusan 16).
- Label "Tiket n dari N" memakai `uppercase` dan warna `muted-foreground`, bukan coral (Keputusan 6).
- Ikon kondisi waktu habis dan gagal memakai `destructive` (`#ff8a8a`), sesuai tabel kondisi PRD.

### Perbedaan dari rencana

- Cetak: `PracticeNotice` ikut tercetak, tidak disembunyikan, karena menyembunyikannya berarti mengubah `src/components/shared/practice-notice.tsx` (berkas bersama di luar rencana). Hero tanpa tombol kembali, peringatan QR, dan tiket ikut tercetak.
- Blok `@media print` juga menimpa `--secondary` (latar badge) dan `--success` (teks "Lunas"), karena hijau di kertas putih kontrasnya sekitar 1,9:1. Kotak QR memakai `print:bg-background print:text-foreground` supaya modul QR tetap hitam di atas putih.
- Cek axe untuk `/berhasil` dengan pesanan ada di file baru `berhasil-aksesibilitas.spec.ts`, bukan di `aksesibilitas.spec.ts` bersama.
- Ada tambahan `qr-warning.tsx`, dan `SuccessHeader` diekspor dari `@/features/orders`.
- State e2e mengikuti fixture #3 (lihat Pengujian).

### Belum dikerjakan

- **Dialog cetak sungguhan:** tidak dibuka. Tes mengganti `window.print`, lalu hasil cetaknya dicek lewat `emulateMedia` dan `page.pdf()`.
- **Screenshot cetak:** sempat menangkap warna badge yang masih transisi (`transition-[color]` bawaan `Badge`). Nilai CSS-nya sudah benar (`--success: #040506`), dan PDF tidak terpengaruh.
- Sudah dikerjakan saat merge: langkah 6 (rebase, salinan `empty.tsx`, `order-store.ts`, dan fixture identik dengan `main`), alur asli dari `/pembayaran` (2 tiket Jakarta, 390 dan 1280 px), dan pembaruan `docs/design/README.md`.
