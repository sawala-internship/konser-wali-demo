# Rencana: Detail Event (`/konser/[slug]`)

Status: `SELESAI`. Issue: #2

## Tujuan

Pembeli yang memilih kota di landing bisa membaca nama konser, tanggal, jam open gate, jam mulai, venue, dan tautan peta. Pembeli juga bisa membandingkan kategori tiket (harga, benefit, status stok), memilih 1 sampai 4 tiket, membaca syarat sebelum beli, lalu menekan "Lanjut Bayar". Tombol itu membuat pesanan contoh dan membuka `/pembayaran`. Alamat kota yang tidak dikenal menampilkan halaman tidak ditemukan.

## Sumber

- Issue: #2 "Halaman detail event"
- PRD: "2. Detail Event", "Aturan pesanan", "Kebutuhan non-fungsional", dan "Style guide dan tone" di `docs/PRD.md`
- Keputusan pemilik projek tanggal 2026-12-21 (lihat bagian "Keputusan")
- Desain (diambil lewat Stitch MCP `list_screens` dan `download_file`, berhasil):
  - HP (`390×1988`): `projects/17156751329025370758/screens/node_853182107519276876` ("Detail Event — Konser Wali")
  - Desktop (`1280×1421`): `projects/17156751329025370758/screens/node_17188809337605493455` ("Detail Event (Desktop) — Konser Wali")
  - Design system: `assets/canvas_node_node_8462349729380583570`
  - HTML kedua layar disimpan sebagai data desain di `docs/design/02-detail-hp.html` dan `docs/design/02-detail-desktop.html`. Foto base64 di dalamnya (foto stok AI bertuliskan "THE UPBEATS") diganti teks `DATA_URI` supaya file tetap kecil, lalu dirapikan dengan Prettier supaya `pnpm format:check` tetap lolos. Selain itu isinya tidak diubah.
  - Stitch tidak memberikan screenshot untuk kedua layar (`screenshot: {}`), jadi tidak ada PNG desktop baru. Gambar cadangan HP `docs/design/02-detail-hp.png` cocok dengan HTML HP.
- Data dan aturan:
  - `getConcert`, `concerts`, `terms`, tipe `Concert`, `TicketCategory`, `StockStatus` dari `@/features/concerts`
  - `changeQuantity`, `countTickets`, `getOrderSummary`, `createOrder`, `MAX_TICKETS`, tipe `Selection` dari `@/features/orders`
  - `formatRupiah`, `formatDate`, `formatLongDate` dari `@/lib/format`
- Next.js 16.5 (dibaca dari `node_modules/next/dist/docs`): `params` berupa `Promise` dan diketik dengan `PageProps<'/konser/[slug]'>`. `generateStaticParams` bersama `dynamicParams = false` membuat slug di luar daftar menjadi 404. `notFound()` dari `next/navigation` merender `src/app/not-found.tsx`.

## Komponen

Urutan pencarian: `src/components/ui` dulu, lalu shadcn/ui, baru buat sendiri. Warna, radius, dan huruf memakai token `globals.css` (`bg-card`, `border-border`, `text-muted-foreground`, `text-success`, `text-brand`, `text-destructive`, `rounded-xl` = 16 px, `rounded-md` = 8 px). Kode hex dari HTML Stitch tidak disalin ke komponen. Token `outline-subtle` (`#222325`) diganti `border-border` atau `Separator`, dan bayangan inset Stitch dilewati (keputusan A7). Coral (`text-brand`) hanya dipakai untuk badge status "Hampir habis" (keputusan A6). Huruf (K2): harga dan rupiah (harga kategori, "Total sementara") memakai Inter (`font-sans`) dengan `tabular-nums`; tanggal boleh `font-mono` seperti landing. Tidak ada footer di halaman ini, cukup `PracticeNotice` dari layout (K1).

| Elemen di desain                                                                    | Komponen                                                                                       | Asal                                                                                                                                                                        |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tombol kembali (ikon panah, 44 px) di header, menuju `/#jadwal`                     | `Button` `variant="outline"` `size="icon"` + `asChild` `Link`, ikon `ArrowLeft` lucide         | Sudah ada (`button.tsx`)                                                                                                                                                    |
| Header kontekstual (judul konser + tanggal, menempel di atas), tanpa tombol bagikan | `EventHeader` di `features/concerts`                                                           | Buat sendiri (keputusan A5). `LandingNavbar` berisi anchor landing (`#jadwal`)                                                                                              |
| Poster panggung + badge status kota                                                 | `next/image` (`/images/panggung.jpg`) + `StockBadge`                                           | Buat sendiri (`EventOverview`). Tanpa gradasi. Badge berlatar solid dengan label landing                                                                                    |
| Badge status kota dan kategori ("Masih ada", "Hampir habis", "Sold out")            | `Badge` varian `success`, `brand`, `outline` (titik warna + teks)                              | Sudah ada (`badge.tsx`). Pemetaannya dipindah ke `StockBadge` dan dipakai landing (jawaban 8)                                                                               |
| Kotak "Tanggal" dan "Waktu"                                                         | `Card` + `CardContent`, ikon `CalendarDays` dan `Clock`                                        | Sudah ada (`card.tsx`)                                                                                                                                                      |
| Kotak venue + tombol "Peta" (HP dan desktop sama)                                   | `Card` + `Button` `variant="outline"` `asChild` `<a target="_blank">`, ikon `MapPin` dan `Map` | Sudah ada. Ikon dan nama venue memakai warna teks biasa, bukan coral (A6)                                                                                                   |
| Pesan batas 4 tiket                                                                 | `Alert` + `AlertDescription`, ikon `CircleAlert`                                               | Sudah ada (`alert.tsx`). `variant="default"` (jawaban 4)                                                                                                                    |
| Kartu kategori tiket                                                                | `Card`, `CardHeader`, `CardTitle`, `CardAction`, `CardContent`, `CardFooter`                   | Sudah ada                                                                                                                                                                   |
| Tombol kurang dan tambah (44 px) + angka jumlah                                     | `QuantityStepper`: dua `Button` `variant="outline"` `size="icon"` + `<output>`                 | Buat sendiri. shadcn tidak punya stepper angka. `ButtonGroup` menempelkan tombol, desain tidak. Saat 4: tombol tambah `disabled`, fokus pindah ke tombol kurang (jawaban 3) |
| Pemisah di atas baris "Jumlah"                                                      | `CardFooter` dengan `border-t` (`border-border`)                                               | Sudah ada                                                                                                                                                                   |
| Kartu sold out + kalimat "Yah, kategori ini udah ludes…"                            | `Card` yang sama, tanpa `QuantityStepper`, tanpa `opacity`                                     | Sudah ada                                                                                                                                                                   |
| Accordion "Syarat sebelum beli" (kartu terpisah per item)                           | `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`                           | Sudah ada (`accordion.tsx`). Bawaannya sudah kartu `rounded-xl border bg-card` dengan `gap-2`                                                                               |
| Bar bawah menempel (HP) / kartu "Ringkasan pilihan" menempel di kolom kanan (lg)    | `OrderSummary`: `Card` di lg, bar `sticky bottom-0 border-t bg-card` di bawah lg (lihat Hasil) | Buat sendiri (komposisi), satu komponen responsif supaya tombol "Lanjut Bayar" tidak ganda. Total = `ticketTotal` berlabel "Total sementara" (jawaban 1)                    |
| Tombol "Lanjut Bayar" + ikon panah                                                  | `Button` (varian `default`), ikon `ArrowRight`                                                 | Sudah ada                                                                                                                                                                   |
| Kondisi memproses setelah "Lanjut Bayar" ditekan                                    | `Spinner` di dalam `Button` + `disabled`                                                       | Tambah dari shadcn (`pnpm ui:add spinner`), sesuai aturan skill shadcn                                                                                                      |
| Kategori kosong (kondisi tidak digambar)                                            | `Empty` (`EmptyHeader`, `EmptyTitle`, `EmptyDescription`)                                      | Tambah dari shadcn (`pnpm ui:add empty`). Teks "Kategori tiket untuk kota ini belum tersedia." (jawaban 6). #4 memakainya ulang setelah rebase (A4)                         |
| Gagal membuat pesanan (kondisi tidak digambar)                                      | `Alert` `variant="destructive"`                                                                | Sudah ada. Teks "Pesananmu belum tersimpan. Coba lagi, ya." (jawaban 5)                                                                                                     |
| Kota tidak dikenal                                                                  | `src/app/not-found.tsx`                                                                        | Sudah ada                                                                                                                                                                   |
| Bar "Studi kasus latihan"                                                           | `PracticeNotice` dari `layout.tsx`                                                             | Sudah ada, tetap tampil (bar bawah menempel tidak boleh menutupinya)                                                                                                        |

Tidak dibuat di issue ini: denah zona panggung (SVG), tombol bagikan di header, dan footer (`LandingFooter` tidak dipakai, K1).

Teks dari data, bukan ditulis ulang di komponen: judul (`concert.title`, tanpa akhiran "— Tur 2026"), ringkasan, tanggal, jam, venue, alamat, `mapUrl`, nama kategori, harga, deskripsi kategori, status stok (`concerts`), isi syarat (`terms`), batas tiket (`MAX_TICKETS`), dan total (`getOrderSummary`). Teks PRD ("Mau nonton dari mana?", "Lanjut Bayar", "Pilih tiketnya dulu, ya.", pesan batas, pesan sold out) dan label dari desain yang menamai hal di PRD ("Pilih kategori dan jumlah tiket (maksimal {MAX_TICKETS} tiket per transaksi).", "Syarat sebelum beli", "Tanggal", "Waktu", "Peta", "Jumlah", "{n} tiket dipilih", "Ringkasan pilihan", "Total sementara"), teks gagal simpan "Pesananmu belum tersimpan. Coba lagi, ya." (jawaban 5), dan teks kategori kosong "Kategori tiket untuk kota ini belum tersedia." (jawaban 6) disimpan satu kali di `src/features/concerts/data/detail-copy.ts` (keputusan A8). Angka 4 di kalimat diambil dari `MAX_TICKETS`. Label "Waktu" dipakai di semua lebar, bukan "Jam Acara" (jawaban 11). Label "Sold out" untuk bar bawah Surabaya memakai label yang sama dengan `StockBadge`, tanpa kalimat baru (jawaban 2).

## File

| File                                                       | Baru atau diubah | Isinya                                                                                                                                                                                      |
| ---------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/ui/spinner.tsx`                            | Baru             | Dari `pnpm ui:add spinner`                                                                                                                                                                  |
| `src/components/ui/empty.tsx`                              | Baru             | Dari `pnpm ui:add empty`. Berkas bersama: #4 memakainya setelah rebase                                                                                                                      |
| `src/app/konser/[slug]/page.tsx`                           | Diubah           | Hanya menyusun: `generateStaticParams` dari `concerts`, `dynamicParams = false`, `generateMetadata` (judul dari `concert.title`), `getConcert` + `notFound()`, lalu menyusun bagian halaman |
| `src/features/concerts/data/detail-copy.ts`                | Baru             | Copy halaman detail yang bukan data konser (lihat Komponen)                                                                                                                                 |
| `src/features/concerts/components/stock-badge.tsx`         | Baru             | `StockBadge`: pemetaan `StockStatus` ke label dan varian `Badge`, dipindah dari `concert-schedule.tsx` dan dipakai landing dan detail (jawaban 8)                                           |
| `src/features/concerts/components/concert-schedule.tsx`    | Diubah           | Memakai `StockBadge`, tanpa perubahan tampilan landing (jawaban 8)                                                                                                                          |
| `src/features/concerts/components/event-header.tsx`        | Baru             | Header menempel: tombol kembali ke `/#jadwal`, judul konser, tanggal                                                                                                                        |
| `src/features/concerts/components/event-overview.tsx`      | Baru             | Poster + badge kota, `h1`, ringkasan, kotak tanggal dan waktu, kotak venue + tautan peta                                                                                                    |
| `src/features/concerts/components/event-terms.tsx`         | Baru             | Bagian "Syarat sebelum beli" dengan `Accordion` dari `terms`                                                                                                                                |
| `src/features/concerts/index.ts`                           | Diubah           | Mengekspor `EventHeader`, `EventOverview`, `EventTerms`, `StockBadge`                                                                                                                       |
| `src/features/orders/components/ticket-selection.tsx`      | Baru             | `'use client'`. `TicketSelectionProvider` (context: `concert`, `selection`, `submit`, status) dan hook-nya. Hanya menerima `concert`                                                        |
| `src/features/orders/components/ticket-categories.tsx`     | Baru             | `'use client'`. Judul "Mau nonton dari mana?", pesan batas, kartu kategori, kondisi kosong                                                                                                  |
| `src/features/orders/components/quantity-stepper.tsx`      | Baru             | `'use client'`. Tombol kurang dan tambah + angka, dengan nama aksesibel per kategori                                                                                                        |
| `src/features/orders/components/order-summary.tsx`         | Baru             | `'use client'`. Bar bawah (HP) atau kartu ringkasan (lg): keterangan, total, "Lanjut Bayar", pesan gagal                                                                                    |
| `src/features/orders/index.ts`                             | Diubah           | Mengekspor `TicketSelectionProvider`, `TicketCategories`, `OrderSummary`                                                                                                                    |
| `src/features/orders/components/ticket-selection.test.tsx` | Baru             | Tes komponen dengan state dummy (lihat bagian pengujian). Semua data dummy dibuat di file ini                                                                                               |
| `tests/e2e/detail-event.spec.ts`                           | Baru             | Tes Playwright: alur pilih tiket, batas 4, sold out, Surabaya, 404, gagal, dan cek axe per kondisi                                                                                          |
| `CHANGELOG.md`                                             | Diubah           | Satu baris di "Belum dirilis" setelah selesai                                                                                                                                               |
| `docs/plan/PLAN-detail-event.md`                           | Diubah           | Status dan bagian Hasil                                                                                                                                                                     |

Alasan pembagian fitur: info konser ada di `concerts`, sedangkan pemilihan tiket dan pembuatan pesanan ada di `orders`. Arah ketergantungannya tetap `orders → concerts` (sudah begitu di `rules.ts`). `src/app/konser/[slug]/page.tsx` mengimpor keduanya lewat `@/features/concerts` dan `@/features/orders`.

Susunan halaman (Server Component, `use client` hanya di bagian `orders`):

```text
EventHeader
<TicketSelectionProvider concert>          ← client, membungkus grid
  main#konten  1 kolom (< lg) | lg: 12 kolom (7 + 5)
    kiri:  EventOverview (server) → TicketCategories (client) → EventTerms (server)
    kanan: OrderSummary (client; lg: kartu sticky, < lg: bar sticky bawah)
```

Provider dipakai karena di desktop daftar kategori (kolom kiri) dan ringkasan (kolom kanan) dipisahkan oleh bagian syarat yang tetap Server Component. Tata letak HP dipakai sampai di bawah `lg` (1024 px). Kartu kategori tetap satu kolom di tablet, tanpa `md:grid-cols-3` dari HTML HP.

### Berkas bersama

Urutan merge: #2 dulu, lalu #3, lalu #4 (keputusan A4). Sebelum #2 dinyatakan selesai, branch ini di-rebase ke `main` terbaru, dan konflik di berkas bersama diselesaikan saat itu. Berkas bersama yang disentuh #2:

- `src/components/ui/empty.tsx` dan `spinner.tsx` (baru). #4 memakai `empty` setelah rebase ke hasil merge #2.
- `src/features/concerts/index.ts` dan `src/features/orders/index.ts` (ekspor baru). #3 juga menambah `ORDER_STORAGE_KEY` ke `src/features/orders/index.ts` (A1), jadi konfliknya diselesaikan di rebase #3.
- `src/features/concerts/components/concert-schedule.tsx` (landing): pemetaan badge dipindah ke `StockBadge` (jawaban 8). Tampilan landing harus tetap sama.
- `CHANGELOG.md` (satu baris).
- `docs/design/README.md` tidak diubah di branch ini (A13). Saat merge, baris "Detail event" perlu diperbarui: kolom Desktop dari "Belum disimpan" menjadi `02-detail-desktop.html` (HTML Stitch, tanpa PNG), dan HTML HP `02-detail-hp.html` disebut.
- `src/app/globals.css` tidak diubah (A7).
- Footer: tidak ada footer di halaman ini, `LandingFooter` tidak disentuh (K1).

## Kondisi

| Kondisi                         | Kapan terjadi                                                           | Yang dilihat pengguna                                                                                                                                                                                                                                                                                                                        |
| ------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Memuat (halaman)                | Tidak berlaku                                                           | Data konser statis, halaman di-prerender lewat `generateStaticParams`. Tidak perlu `loading.tsx`                                                                                                                                                                                                                                             |
| Memuat (sebelum hydrate)        | HTML sudah tampil, JS belum jalan                                       | Tombol tambah dan kurang belum bereaksi. "Lanjut Bayar" sudah nonaktif dari server karena pilihan awal 0, jadi tidak ada aksi yang hilang                                                                                                                                                                                                    |
| Memproses                       | Setelah "Lanjut Bayar" ditekan, sampai `/pembayaran` terbuka            | Tombol `disabled` + `Spinner` + `aria-busy`, supaya pesanan tidak dibuat dua kali                                                                                                                                                                                                                                                            |
| Kosong (belum pilih)            | Jumlah tiket 0                                                          | Bar/kartu ringkasan: "Pilih tiketnya dulu, ya." dan "Rp 0", "Lanjut Bayar" nonaktif                                                                                                                                                                                                                                                          |
| Kosong (data)                   | `concert.categories` kosong (tidak ada di data sekarang)                | `Empty` di bagian tiket berteks "Kategori tiket untuk kota ini belum tersedia.", "Lanjut Bayar" nonaktif                                                                                                                                                                                                                                     |
| Nonaktif: batas 4               | `countTickets(selection) === MAX_TICKETS`                               | Pesan "Maksimal 4 tiket per orang, biar yang lain kebagian." muncul dan diumumkan (`role="alert"`). Semua tombol tambah `disabled`; kalau fokus ada di tombol tambah yang baru nonaktif, fokus dipindah ke tombol kurang di kategori yang sama. Pesan memakai `Alert variant="default"` + ikon `CircleAlert`. Pesan hilang saat jumlah turun |
| Nonaktif: kategori sold out     | `category.status === 'sold-out'`                                        | Badge "Sold out" (teks, bukan hanya warna), harga dan nama tetap tampil, kalimat "Yah, kategori ini udah ludes. Cek yang lain, yuk!", tanpa tombol jumlah                                                                                                                                                                                    |
| Nonaktif: semua kategori habis  | `/konser/surabaya` (`status: 'sold-out'`, satu-satunya kategori habis)  | Halaman tetap tampil. Badge kota "Sold out", semua kartu sold out tanpa tombol jumlah, "Lanjut Bayar" nonaktif. Bar bawah menampilkan label "Sold out" dan "Rp 0", tanpa kalimat baru                                                                                                                                                        |
| Nonaktif: tombol kurang         | Jumlah kategori 0                                                       | Tombol kurang nonaktif                                                                                                                                                                                                                                                                                                                       |
| Gagal: kota tidak dikenal       | Slug di luar `concerts`, misalnya `/konser/medan`                       | `src/app/not-found.tsx` ("Halamannya nggak ketemu"), status HTTP 404                                                                                                                                                                                                                                                                         |
| Gagal: pesanan tidak tersimpan  | `createOrder` melempar error (misalnya `sessionStorage` penuh/diblokir) | `Alert variant="destructive"` di atas tombol, fokus tetap di tombol, pilihan tidak hilang, tombol bisa ditekan lagi. Teks: "Pesananmu belum tersimpan. Coba lagi, ya."                                                                                                                                                                       |
| Gagal: error tak terduga render | Error lain saat render                                                  | `src/app/error.tsx` yang sudah ada                                                                                                                                                                                                                                                                                                           |
| Berhasil                        | Minimal 1 tiket dari kategori yang tersedia                             | Keterangan "{n} tiket dipilih", "Total sementara" = `getOrderSummary(...).ticketTotal` (biaya layanan dirinci di pembayaran), "Lanjut Bayar" aktif. Ditekan: `createOrder(concert, selection)` lalu `router.push('/pembayaran')`                                                                                                             |

Aksesibilitas yang direncanakan:

- Semua tombol 44 px (`size="icon"` dan `size="default"` sudah `h-11`/`size-11`).
- Nama tombol jumlah "Tambah tiket Festival (Berdiri)" dan "Kurangi tiket Festival (Berdiri)". Angka jumlah di `<output>` dengan `aria-live="polite"`. Keterangan ringkasan `aria-live="polite"`.
- Badge statis tanpa `role="status"` (Stitch memasangnya di setiap badge, itu membuat live region palsu).
- Tautan peta memakai `concert.venue.mapUrl`, `target="_blank" rel="noopener noreferrer"`, dengan teks "Peta" dan keterangan `sr-only` "(membuka tab baru)".
- Bar bawah memakai `sticky bottom-0` (bukan `fixed`), jadi di akhir halaman bar berhenti di atas `PracticeNotice` dan tidak menutupinya. Elemen fokus di `main` diberi `scroll-margin` atas dan bawah supaya tidak tertutup header atau bar saat dipindah dengan Tab.
- Fokus memakai `ring` proyek, bukan ring coral Stitch.
- Saat total mencapai 4, tombol tambah `disabled` (keluar dari urutan Tab). Supaya fokus keyboard tidak hilang, fokus dipindah ke tombol kurang di kategori yang sama. `button.tsx` tidak diubah.
- Tombol "Lanjut Bayar" nonaktif memakai `opacity-50` bawaan `Button`. Kontrasnya di bawah 4,5:1, tetapi dikecualikan WCAG untuk kontrol nonaktif dan diterima pemilik projek (jawaban 12).
- Kartu sold out tidak memakai `opacity` (di Stitch `opacity-80` menurunkan kontras teks abu ke sekitar 4,9:1), cukup `text-muted-foreground`.
- Temuan di luar issue (A7): lihat bagian "Janggal dan pertanyaan".

## Pengujian dengan data dan state dummy

Detail event adalah halaman pertama di alur beli (detail → pembayaran → berhasil). Halaman ini tidak membutuhkan state dari halaman sebelumnya. Satu-satunya masukan adalah slug di URL, dan pilihan tiket disimpan di state React. Semua state dummy berasal dari data yang sudah ada di `src/features`, dan semua pembuat data dummy ada di file tes (keputusan A2). Aplikasi tidak menerima masukan khusus tes: tidak ada prop pilihan awal, query `?demo=`, flag, atau route dummy (keputusan A3).

### 1. Kota yang sudah ada di data (browser dan Playwright)

| State                                       | Cara membukanya                    | Data yang dipakai                                                                                  |
| ------------------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------- |
| Kota tersedia, kategori lengkap tiga status | `/konser/jakarta`                  | Festival `available` Rp 175.000, Tribun VIP `low` Rp 350.000, Tribun Reguler `sold-out` Rp 225.000 |
| Kota hampir habis, satu kategori habis      | `/konser/bandung`                  | Kota `low`. Festival `low` Rp 150.000, Tribun VIP `sold-out` Rp 325.000                            |
| Kota sold out, semua kategori habis         | `/konser/surabaya`                 | Kota `sold-out`. Festival `sold-out` Rp 150.000                                                    |
| Kota tidak dikenal (404)                    | `/konser/medan`, `/konser/JAKARTA` | Tidak ada di `concerts`                                                                            |

### 2. Pilihan tiket (Vitest + Testing Library)

`ticket-selection.test.tsx` merender `TicketSelectionProvider` + `TicketCategories` + `OrderSummary` dengan konser dari data, lalu mencapai setiap state dengan klik `userEvent` (paling banyak 4 klik). Pilihannya diambil dari contoh di `src/features/orders/orders.test.ts`.

| State dummy                 | `concert`                                                                                  | Cara mencapainya                                                                   | Yang dicek                                                                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Belum pilih                 | `getConcert('jakarta')`                                                                    | Tanpa klik                                                                         | "Pilih tiketnya dulu, ya.", "Rp 0", "Lanjut Bayar" `disabled`, tombol kurang `disabled`                                                                   |
| 1 tiket                     | `getConcert('jakarta')`                                                                    | Tambah Festival 1×                                                                 | Tombol aktif, total sama dengan `getOrderSummary(...)`                                                                                                    |
| Contoh desain (2 Festival)  | `getConcert('jakarta')`                                                                    | Tambah Festival 2×                                                                 | "Total sementara" Rp 350.000 = `getOrderSummary(...).ticketTotal`, bukan `total` 365.000                                                                  |
| Batas 4 (campuran kategori) | `getConcert('jakarta')`                                                                    | Tambah Festival 3×, Tribun VIP 1×                                                  | Pesan batas tampil (`Alert` default), semua tombol tambah `disabled`, fokus pindah ke tombol kurang, kurang 1 → pesan hilang dan tombol tambah aktif lagi |
| Batas 4 (satu kategori)     | `getConcert('bandung')`                                                                    | Tambah Festival 4×                                                                 | Sama seperti di atas, di kota lain                                                                                                                        |
| Kategori sold out           | `getConcert('jakarta')`                                                                    | Tanpa klik                                                                         | Kartu Tribun Reguler tidak punya tombol jumlah dan tetap bertuliskan "Sold out"                                                                           |
| Semua habis                 | `getConcert('surabaya')`                                                                   | Tanpa klik                                                                         | Tidak ada tombol jumlah, bar bawah menampilkan "Sold out", "Lanjut Bayar" `disabled`                                                                      |
| Kategori kosong             | `{ ...getConcert('jakarta')!, categories: [] }` (turunan, dibuat di file tes)              | Tanpa klik                                                                         | `Empty` dengan "Kategori tiket untuk kota ini belum tersedia.", "Lanjut Bayar" `disabled`                                                                 |
| Gagal menyimpan pesanan     | `getConcert('jakarta')`                                                                    | `vi.spyOn(Storage.prototype, 'setItem')` melempar error, tambah 1×, "Lanjut Bayar" | "Pesananmu belum tersimpan. Coba lagi, ya." tampil, pilihan tetap, `push` tidak dipanggil                                                                 |
| Berhasil                    | `getConcert('jakarta')`                                                                    | Tambah Festival 2×, "Lanjut Bayar"                                                 | `next/navigation` di-mock (`vi.mock`), `push('/pembayaran')` dipanggil sekali, `readOrder()` berisi `concertSlug: 'jakarta'` dan `{ festival: 2 }`        |
| Klik dua kali               | `getConcert('jakarta')`                                                                    | Tambah 2×, klik "Lanjut Bayar" dua kali cepat                                      | `createOrder` dan `push` hanya sekali                                                                                                                     |
| Ada pesanan lama            | `getConcert('jakarta')`, sebelumnya `createOrder(getConcert('bandung')!, { festival: 1 })` | Tambah 1×, "Lanjut Bayar"                                                          | Pilihan awal tetap kosong (tidak dipulihkan, jawaban 9). Setelah "Lanjut Bayar", pesanan Bandung diganti                                                  |

Tes komponen berada di dalam fitur `orders`, jadi boleh mengimpor `readOrder` dari `./order-store` tanpa menambah ekspor publik. Setiap tes dimulai dengan `sessionStorage.clear()`, sama seperti `orders.test.ts`.

### 3. Playwright tanpa mengubah kode aplikasi

`tests/e2e/detail-event.spec.ts` memakai URL di tabel 1 dan klik sungguhan. Batas 4 cukup dicapai dengan empat klik tambah. Kondisi yang sulit dicapai dibuat dari sisi tes saja:

- Gagal menyimpan: `page.addInitScript(() => { const s = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k.startsWith('konser-wali-demo:order')) throw new DOMException('penuh', 'QuotaExceededError'); return s.call(this, k, v) } })` sebelum `page.goto('/konser/jakarta')`.
- Pesanan lama: buka `/konser/bandung`, pilih 1, tekan "Lanjut Bayar", lalu buka `/konser/jakarta`. #2 di-merge sebelum #3, jadi tes ini tidak bergantung pada fixture `tests/e2e/fixtures/order.ts` milik #3.
- Berhasil: setelah "Lanjut Bayar", cek `expect(page).toHaveURL('/pembayaran')`. Isi pesanannya dicek di tes Vitest. Setelah #3 di-merge, tes ini boleh membaca pesanan lewat `ORDER_STORAGE_KEY` (A1), tetapi itu tidak menjadi syarat selesai #2.
- 404: `const response = await page.goto('/konser/medan')`, lalu `expect(response?.status()).toBe(404)` dan judul "Halamannya nggak ketemu".
- Axe dijalankan di tiap kondisi: awal Jakarta, batas 4 (pesan tampil), Surabaya, dan 404. `tests/e2e/accessibility.spec.ts` yang sudah ada tidak diubah.
- Ukuran layar: `page.setViewportSize` 360, 390, 1280 dan `scrollWidth === clientWidth` di 360.

### 4. Cek manual di browser

- Kondisi kota dan 404: buka URL di tabel 1.
- Batas 4, sold out, dan berhasil: klik biasa.
- Gagal menyimpan: tempel cuplikan ini di console DevTools sebelum menekan "Lanjut Bayar", lalu muat ulang halaman untuk kembali normal:
  `const s = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k.startsWith('konser-wali-demo:order')) throw new DOMException('penuh', 'QuotaExceededError'); return s.call(this, k, v) }`
- Pesanan lama: jalankan alur Bandung lalu buka Jakarta, atau (setelah #3 di-merge) tempel cuplikan `sessionStorage.setItem(...)` dari fixture #3 (A3). Isi pesanan bisa dilihat di DevTools → Application → Session Storage.

### Kenapa tidak bocor ke pengguna produksi

- Tidak ada query string, cookie, env flag, prop khusus tes, atau route simulasi di `src/`. Halaman produksi hanya memberikan `concert` ke provider.
- Konser turunan (kategori kosong), pengganti `setItem`, dan pesanan lama hanya ada di `*.test.tsx`, `tests/e2e/`, atau cuplikan console, yang tidak ikut dibundel Next.
- Data kota yang dipakai adalah data contoh yang memang tampil di aplikasi (ditandai `PracticeNotice`).

## Janggal dan pertanyaan

Tidak ada pertanyaan terbuka.

### Temuan di luar issue

Dicatat untuk ditangani terpisah, tidak diubah di issue ini:

- Kontras garis tepi kontrol (`--border` `#363739` di latar gelap) sekitar 1,7:1, di bawah 3:1 untuk komponen UI (A7). `globals.css` tidak diubah.
- Format kode pesanan: `createOrder` membuat `WALI-<yymmdd>-<4 digit>`, sedangkan contoh di `docs/API.md` `WALI-8921` (A12). Halaman ini hanya membuat pesanan dan tidak menampilkan kodenya.
- `docs/design/README.md` baris "Detail event" perlu diperbarui saat merge: kolom Desktop menjadi `02-detail-desktop.html`, dan HTML HP `02-detail-hp.html` disebut (A13).

## Keputusan (2026-12-21)

- **Judul konser (dulu pertanyaan 1, A8):** memakai `concert.title` apa adanya, tanpa akhiran "— Tur 2026".
- **Tombol bagikan (dulu 2):** dibuang dari header.
- **Copy dari desain (dulu 3, A8):** label yang menamai hal di PRD boleh dipakai dan disimpan di `src/features/concerts/data/detail-copy.ts`. "Tiket tersedia" diganti label landing. Label denah ikut hilang bersama denahnya. Label waktu: lihat jawaban 11.
- **Total di bar bawah (dulu 4, A10):** lihat jawaban 1.
- **`/konser/surabaya` (dulu 5):** halaman tetap tampil, semua kategori dan "Lanjut Bayar" nonaktif. Teks bar bawah: lihat jawaban 2.
- **Denah zona panggung (dulu 6):** tidak dibuat di issue ini.
- **Isi syarat (dulu 7, A9):** mengikuti `terms` yang ada. Kebijakan refund belum diputuskan, jadi tidak ada teks refund dari Stitch.
- **Poster (dulu 8):** `/images/panggung.jpg` tanpa gradasi. Badge berlatar solid dengan label landing ("Masih ada", "Hampir habis", "Sold out").
- **Pesan batas (dulu 9):** muncul saat jumlah sudah 4, sesuai issue. Warnanya: lihat jawaban 4.
- **Tombol tambah saat 4 (dulu 10):** lihat jawaban 3.
- **Teks gagal simpan (dulu 11) dan kategori kosong (dulu 12):** lihat jawaban 5 dan 6.
- **Berkas bersama (dulu 13, A4, A7, A13):** `outline-subtle` diganti `border-border`/`Separator` tanpa token baru, bayangan inset dilewati, `globals.css` tidak diubah. Kontras garis tepi kontrol (~1,7:1) dicatat untuk issue terpisah. Urutan merge #2 → #3 → #4 dengan rebase sebelum selesai. `empty` ditambahkan oleh #2. `docs/design/README.md` tidak diubah di branch ini dan diperbarui saat merge. Pemindahan `StockBadge`: lihat jawaban 8.
- **Ketergantungan (dulu 14, A1, A2, A4):** `ORDER_STORAGE_KEY` diekspor oleh #3 dan fixture `tests/e2e/fixtures/order.ts` milik #3. #2 tidak bergantung pada keduanya karena di-merge lebih dulu. Pembuat data dummy hanya ada di `tests/` dan `*.test.*`, jadi prop `initialSelection` dari rencana sebelumnya dihapus. Pemulihan pilihan: lihat jawaban 9.
- **Desktop dan tablet (dulu 15, A6):** tata letak desktop mulai `lg` (1024 px), tanpa grid 3 kolom di tablet. Venue di desktop tidak memakai tautan coral; kotak venue + tombol "Peta" sama dengan HP.
- **Tautan peta (dulu 16):** `concert.venue.mapUrl`, membuka tab baru, dengan keterangan untuk pembaca layar.
- **Kontras (dulu 17, A7):** kartu sold out tanpa `opacity`. Kontras tombol nonaktif: lihat jawaban 12.
- **Tombol kembali (dulu 18, A11):** menuju `/#jadwal`.
- **Huruf mono (dulu 19, A14):** lihat K2 dan jawaban 10.
- **Cek manual (A3):** lewat URL, klik, dan cuplikan console DevTools. Tidak ada query `?demo=`, flag, atau route dummy.

### Jawaban pertanyaan terbuka (rencana disetujui)

Nomor mengikuti daftar "Janggal dan pertanyaan" versi sebelumnya.

- **K1 (footer, jawaban 7):** tidak ada footer di halaman detail, pembayaran, dan berhasil. Cukup `PracticeNotice` dari layout. `LandingFooter` tidak dipakai.
- **K2 (huruf, jawaban 10):** harga dan rupiah memakai Inter sesuai PRD. Tanggal boleh mono seperti landing. Kode pesanan dan hitung mundur tetap mono.
- **Jawaban 1 (total, A10):** bar bawah dan kartu ringkasan menampilkan `ticketTotal` berlabel "Total sementara". Biaya layanan dirinci di pembayaran.
- **Jawaban 2 (Surabaya):** bar bawah hanya menampilkan label "Sold out" yang sudah ada, tanpa kalimat baru.
- **Jawaban 3 (tombol tambah saat 4):** `disabled`, fokus dipindah ke tombol kurang di kategori yang sama, `button.tsx` tidak diubah.
- **Jawaban 4 (warna pesan batas):** `Alert` varian default dengan ikon `CircleAlert`.
- **Jawaban 5 (gagal simpan):** "Pesananmu belum tersimpan. Coba lagi, ya."
- **Jawaban 6 (kategori kosong):** `Empty` berteks "Kategori tiket untuk kota ini belum tersedia.", "Lanjut Bayar" nonaktif.
- **Jawaban 7 (footer):** lihat K1.
- **Jawaban 8 (`StockBadge`):** dipindah ke `src/features/concerts/components/stock-badge.tsx` dan dipakai landing. Tampilan landing tidak berubah.
- **Jawaban 9 (kembali dari `/pembayaran`):** pilihan tidak dipulihkan. Pesanan lama ditimpa saat "Lanjut Bayar".
- **Jawaban 10 (mono):** lihat K2. Harga memakai Inter, tanggal boleh mono.
- **Jawaban 11 (label waktu):** "Waktu" di semua lebar.
- **Jawaban 12 (kontras tombol nonaktif):** diterima, `button.tsx` tidak diubah.

## Langkah

1. Rencana sudah `DISETUJUI`. Implementasi baru dimulai setelah ada perintah "lanjut implementasi" dari coordinator.
2. `pnpm ui:add spinner empty`, lalu baca file yang ditambahkan dan pastikan ikonnya lucide dan impornya `@/lib/utils`.
3. Route: `generateStaticParams`, `dynamicParams = false`, `generateMetadata`, `getConcert` + `notFound()` di `page.tsx` dengan isi sementara. Cek `/konser/jakarta` 200 dan `/konser/medan` 404.
4. `StockBadge`, lalu `concert-schedule.tsx` memakainya. Cek landing tidak berubah di 390 dan 1280 px.
5. `detail-copy.ts` dengan teks PRD, label desain yang disetujui ("Waktu", "Total sementara", dan lainnya), teks gagal simpan, dan teks kategori kosong.
6. `EventHeader` di 390 px: tombol kembali ke `/#jadwal`, judul, tanggal.
7. `EventOverview` di 390 px: poster, badge, judul, tanggal dan waktu, venue + peta.
8. `TicketSelectionProvider` + `QuantityStepper` + `TicketCategories` di 390 px, termasuk sold out, pesan batas (`Alert` default), tombol tambah `disabled` saat 4, dan pemindahan fokus ke tombol kurang.
9. `OrderSummary` sebagai bar bawah di 390 px: "Total sementara" dari `ticketTotal` (Inter, `tabular-nums`), label "Sold out" untuk kota yang habis, padding bawah halaman, "Lanjut Bayar" dengan `createOrder` + `router.push('/pembayaran')`, kondisi memproses dan gagal.
10. `EventTerms` di 390 px.
11. Cek 360 px: tidak ada scroll ke samping, judul header terpotong rapi, bar bawah tidak menutupi isi.
12. Perlebar ke `lg`: grid 7 + 5, ringkasan menempel di kanan, bar bawah hilang. Bandingkan dengan `02-detail-desktop.html` di 1280 px. Pastikan di 768 px kartu kategori tetap satu kolom.
13. Tes Vitest `ticket-selection.test.tsx` untuk semua state dummy di tabel 2.
14. Tes Playwright `tests/e2e/detail-event.spec.ts` (alur, 404, gagal, axe per kondisi, 360/390/1280).
15. `pnpm check`, `pnpm build`, `pnpm a11y`.
16. Cek di browser pada 360, 390, dan 1280 px, dibandingkan dari atas ke bawah dengan desain, termasuk cuplikan console untuk kondisi gagal. Coba dengan keyboard saja: Tab ke semua tombol, Enter/Space di tambah dan kurang, buka-tutup syarat, "Lanjut Bayar".
17. Rebase ke `main` terbaru (A4), selesaikan konflik di berkas bersama, lalu ulangi `pnpm check` dan `pnpm build`.
18. Isi bagian Hasil, ubah status menjadi `SELESAI`, tambah satu baris di `CHANGELOG.md`. Catat untuk merge: `docs/design/README.md` baris "Detail event" perlu diperbarui (A13). Setelah #2 di-merge, #3 dan #4 rebase ke hasilnya.

## Selesai jika

- [x] Nama, tanggal, jam, lokasi, dan tautan peta sesuai data kota
- [x] Jumlah tiket bisa ditambah dan dikurangi, maksimal 4 untuk semua kategori
- [x] Saat sudah 4, muncul pesan batas tiket dari PRD
- [x] Kategori yang habis tidak bisa dipilih dan tetap bertuliskan "Sold out"
- [x] "Lanjut Bayar" baru aktif kalau minimal 1 tiket dipilih
- [x] "Lanjut Bayar" membuat pesanan dan membuka `/pembayaran`
- [x] Kota yang tidak dikenal menampilkan halaman tidak ditemukan
- [x] `/konser/surabaya` tampil dengan semua kategori sold out dan "Lanjut Bayar" nonaktif
- [x] `/konser/surabaya` menampilkan label "Sold out" di bar bawah, tanpa kalimat baru
- [x] Bar bawah dan kartu ringkasan menampilkan "Total sementara" dari `ticketTotal`, dengan harga dalam huruf Inter
- [x] Saat sudah 4, tombol tambah nonaktif dan fokus keyboard pindah ke tombol kurang, bukan hilang
- [x] Gagal simpan menampilkan "Pesananmu belum tersimpan. Coba lagi, ya." dan pilihan tidak hilang
- [x] Landing tetap sama setelah memakai `StockBadge`, dan halaman detail tidak memakai footer
- [x] Tombol kembali menuju `/#jadwal`, tautan peta membuka `mapUrl` di tab baru dengan keterangan untuk pembaca layar
- [x] Tidak ada scroll ke samping di 360 px, tampilan sesuai desain di 390 dan 1280 px, satu kolom di bawah 1024 px
- [x] Semua bisa dipakai dengan keyboard, fokus terlihat, area sentuh minimal 44 px
- [x] `pnpm check`, `pnpm build`, dan `pnpm a11y` lolos
- [x] Cek yang sama lolos lagi setelah rebase ke `main` terbaru (A4)

## Hasil

Status `SELESAI`: semua kriteria sudah dicek. Di-merge ke `main` lokal 2026-12-21 dengan urutan #2, #3, #4 (A4). Setelah rebase dan merge, `pnpm check`, `pnpm build`, dan seluruh `pnpm test:e2e` (termasuk `aksesibilitas`) lolos lagi di #3 dan #4, dan alur detail → pembayaran → berhasil dicoba di Chromium pada 390 dan 1280 px. Branch ini di-merge pertama, jadi tidak perlu rebase.

### Yang dibuat

- `pnpm ui:add spinner empty`: `src/components/ui/spinner.tsx` dan `src/components/ui/empty.tsx` (isi bawaan shadcn, tidak diubah).
- `features/concerts`: `StockBadge` + `stockLabel` (dipindah dari `concert-schedule.tsx`, landing memakainya), `detail-copy.ts`, `EventHeader`, `EventOverview`, `EventTerms`, dan ekspornya di `index.ts`.
- `features/orders`: `TicketSelectionProvider` (pilihan selalu mulai kosong, satu kali simpan walau diklik berkali-kali), `QuantityStepper` (fokus pindah ke tombol pasangan saat tombol yang difokus menjadi nonaktif), `TicketCategories`, `OrderSummary`, dan ekspornya di `index.ts`.
- `src/app/konser/[slug]/page.tsx`: `generateStaticParams`, `dynamicParams = false`, `generateMetadata`, `notFound()`, lalu menyusun bagian halaman.
- Tes: `src/features/orders/components/ticket-selection.test.tsx` (13 tes) dan `tests/e2e/detail-event.spec.ts` (10 tes).

### Cek yang dijalankan

- `pnpm check`: lolos (Prettier, ESLint `--max-warnings=0`, `tsc`, Vitest 4 file / 32 tes, 13 di antaranya baru).
- `pnpm build` (Turbopack): lolos. `/konser/jakarta`, `/konser/bandung`, `/konser/surabaya` di-prerender (SSG).
- `pnpm a11y` (dengan kunci Playwright bersama): 4/4 lolos.
- `pnpm exec playwright test tests/e2e/detail-event.spec.ts` (dengan kunci): 10/10 lolos. Isinya: info kota dan axe, batas 4 dengan keyboard di 390 px dan axe, sold out, Surabaya dan axe, lanjut bayar (termasuk pesanan Bandung lama), gagal simpan, 404 untuk `/konser/medan` dan `/konser/JAKARTA` dan axe, serta tanpa scroll ke samping di 360, 390, 1280 px untuk ketiga kota.
- Browser (Chromium lewat Playwright, `next start` dan `next dev` di port 3102): screenshot 360, 390, 768, 1280 px untuk Jakarta, Bandung, Surabaya. Dibandingkan dengan `02-detail-hp.png`/`02-detail-hp.html` dan `02-detail-desktop.html`. `scrollWidth === clientWidth` di semua lebar.
- Keyboard: urutan Tab Jakarta, Surabaya, 404, kondisi gagal, dan berhasil. Semua elemen fokus punya ring, tombol 44×44 px, accordion buka-tutup dengan Enter/Space, "Lanjut Bayar" dengan Enter membuka `/pembayaran`. Di kondisi gagal, fokus tetap di "Lanjut Bayar".
- Landing: screenshot `/` sebelum dan sesudah `StockBadge` di 390 dan 1280 px. 1280 px identik (0 piksel beda). 390 px hanya berbeda di indikator "Compiling…" milik Next dev di pojok kiri bawah, bukan isi halaman.

### Perbedaan dari desain

- Bar bawah memakai `sticky`, bukan `fixed` seperti Stitch, supaya `PracticeNotice` tidak tertutup di akhir halaman. Ini juga mengganti rencana awal "padding-bottom", yang tidak bisa mencegah bar menutupi `PracticeNotice` karena keterangan itu ada di layout.
- Ditemukan saat cek keyboard: pemicu syarat pertama bisa tertutup bar bawah saat di-Tab. Diperbaiki dengan `scroll-margin` di `main` (tidak ada di desain).
- Label "Total sementara" di HP hanya untuk pembaca layar (`sr-only`). Desain HP tidak menampilkan label itu, dan di 390 px tidak ada ruang di samping tombol. Di `lg` labelnya terlihat seperti desain desktop.
- Tombol "Peta" memakai ukuran bawaan `Button` (teks 16 px, `h-11`), bukan teks 12 px seperti Stitch, jadi nama venue Jakarta terlipat dua baris di 390 px.
- Kartu sold out di desktop: harga tetap di kolom kiri di bawah deskripsi, bukan di kanan seperti Stitch. Deskripsi kategori tetap tampil di atas kalimat sold out, mengikuti desain HP.
- Harga memakai Inter (K2), bukan mono seperti Stitch. Tanggal di header tetap mono.
- Teks isi accordion memakai ukuran bawaan `Accordion` (16 px), bukan 14 px seperti Stitch.
- Yang sudah diputuskan sebelumnya: tanpa denah, tanpa tombol bagikan, tanpa gradasi poster, tanpa bayangan inset, badge landing, venue desktop berupa kotak + tombol "Peta".

### Belum

- Screen reader sungguhan (VoiceOver/NVDA) belum dicoba. Pengumuman `aria-live` dan `role="alert"` baru dicek lewat DOM dan axe.
- Sudah dikerjakan saat merge: `docs/design/README.md` diperbarui (A13), dan `CHANGELOG.md` mendapat satu baris.
