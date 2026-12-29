# Rencana: Halaman Pembayaran (`/pembayaran`)

Status: `SELESAI`. Issue: #3

## Tujuan

Pembeli yang sudah memilih tiket di `/konser/<slug>` bisa mengisi data diri, memilih cara bayar, dan menekan "Bayar Sekarang" sebelum tiket dilepas dalam 15 menit. Total yang dilihat di ringkasan sama dengan total di tombol bayar, dan pembeli tahu apa yang terjadi saat pembayaran menunggu, gagal, kehabisan waktu, atau saat belum ada pesanan. Pembeli di bawah 18 tahun diminta persetujuan dan kontak orang tua.

## Sumber

- Issue: #3 "Halaman pembayaran" (`gh issue view 3`)
- PRD: "3. Payment Page" termasuk tabel "Kondisi selain form", "Aturan pesanan", "Kebutuhan non-fungsional", "Style guide dan tone" di `docs/PRD.md`
- Desain, diambil lewat Stitch MCP (`list_screens` lalu `download_file`), projek `projects/17156751329025370758` ("Remix of PRD Design Implementation"):
  - HP (`390×1532`): `projects/17156751329025370758/screens/node_16306508057970722493` ("Payment Page — Konser Wali"), disimpan di `docs/design/03-pembayaran-hp.html`
  - Desktop (`1280×1024`): `projects/17156751329025370758/screens/node_12497312526376264128` ("Payment Page (Desktop) — Konser Wali"), disimpan di `docs/design/03-pembayaran-desktop.html`
  - Design system: `assets/canvas_node_node_8462349729380583570`
  - Kedua HTML dirapikan dengan Prettier. Layar ini tidak punya gambar base64, jadi tidak ada yang diganti `DATA_URI`.
  - Screenshot di Stitch kosong (`screenshot: {}`), jadi pembanding visual memakai gambar cadangan `docs/design/03-pembayaran-hp.png` dan `docs/design/03-pembayaran-desktop.png`. Isi keduanya cocok dengan HTML Stitch.
  - `docs/design/README.md` (berkas bersama) tidak diubah di branch ini. Saat merge, baris "Pembayaran" perlu menyebut kedua file HTML di atas.
- Data dan aturan yang sudah ada:
  - `@/features/orders`: `buyerSchema`, `needsParentConsent`, `type BuyerValues`, `createOrder`, `payOrder`, `PaymentError`, `useOrder`, `getOrderSummary`, `type Order`
  - Internal `src/features/orders`: `readOrder`, `subscribeOrder`, `HOLD_MINUTES`, `STORAGE_KEY` (belum diekspor)
  - `@/features/concerts`: `getConcert`, `concerts`, `type Concert`
  - `@/lib/format`: `formatRupiah`, `formatDate`, `formatCountdown`

### Ukuran dan gaya dari HTML Stitch

| Bagian             | HP (390 px)                                                                                                          | Desktop (1280 px)                                                                  |
| ------------------ | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Header             | Tinggi 64 px, `border-b`, tombol kembali 44×44, judul 18/24 semibold, kode pesanan mono 12 px, "Langkah 2/2" kanan   | Tinggi 72 px, "WALI-… · Langkah 2/2" di bawah judul, hitung mundur jadi pill kanan |
| Hitung mundur      | Strip di bawah header, latar Card, ikon timer, teks 14 px, angka mono coral                                          | Pill `rounded-md` border, ikon timer coral                                         |
| Konten             | `max-w-[1200px]`, padding 16 px, jarak atas 24 px, jarak antar section 32 px                                         | Padding 32 px, grid 12 kolom: kiri 7 (form), kanan 5 (ringkasan, `sticky top-24`)  |
| Judul section      | 24/30 medium ("Data pembeli", "Pilih cara bayar")                                                                    | 32/38 medium                                                                       |
| Kartu Data pembeli | Radius 16, padding 24, border, isian satu kolom, jarak 16                                                            | Isian dua kolom (Nama, Email / WhatsApp, Tanggal lahir)                            |
| Isian              | Label 15 px semibold, input min 44 px radius 8 latar Input, petunjuk 14 px teks sekunder                             | Sama                                                                               |
| Pilihan cara bayar | Kartu radius 16 min-h 64, radio kiri, judul 18 px, ikon kanan; terpilih: border coral, latar Input                   | Sama                                                                               |
| Ringkasan pesanan  | Kartu radius 16 padding 24, ikon tiket, baris rincian 14 px, "Total bayar" 18 px, garis pemisah                      | Sama, ditambah checkbox S&K dan tombol "Bayar Sekarang" di dalam kartu             |
| Checkbox S&K       | Kartu terpisah di bawah ringkasan                                                                                    | Di dalam kartu ringkasan, dipisah garis                                            |
| Tombol bayar       | Bar bawah menempel (`fixed`), min-h 76 px: "Total tagihan" + angka kiri, tombol "Bayar Sekarang" + ikon gembok kanan | Tombol penuh di kartu ringkasan, tidak ada bar bawah                               |

Yang sengaja tidak diikuti dari HTML Stitch: warna `outline-subtle` (`#222325`) diganti `border-border`/`Separator`, bayangan inset "keyboard key" dilewati (sama dengan landing), cincin fokus coral (`ring-accent`) diganti `ring` bawaan komponen, dan angka rupiah memakai Inter, bukan mono. Lihat Keputusan A6, A7, dan K2.

## Komponen

| Elemen di desain                                                                         | Komponen                                                                                                                                            | Asal                                                                                                                                                                                                                                                                    |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tombol kembali (ikon panah)                                                              | `Button` `variant="outline"` `size="icon"` + `asChild` `Link`, `aria-label`                                                                         | Sudah ada (`src/components/ui/button.tsx`)                                                                                                                                                                                                                              |
| Tombol "Bayar Sekarang", "Coba Lagi", "Ganti Metode", "Pilih Tiket Lagi", "Lihat Jadwal" | `Button` (`default`; "Ganti Metode" `outline`)                                                                                                      | Sudah ada                                                                                                                                                                                                                                                               |
| Kartu Data pembeli, Ringkasan pesanan, kartu S&K (HP)                                    | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`                                                                   | Sudah ada (`src/components/ui/card.tsx`, `rounded-xl` = 16 px)                                                                                                                                                                                                          |
| Isian Nama dan Tanggal lahir                                                             | `Field`, `FieldLabel`, `FieldDescription`, `FieldError`, `Input` (`type="date"` untuk tanggal lahir)                                                | Sudah ada (`field.tsx`, `input.tsx`)                                                                                                                                                                                                                                    |
| Isian Email dan WhatsApp dengan ikon di kiri                                             | `InputGroup`, `InputGroupAddon`, `InputGroupInput`                                                                                                  | Tambah dari shadcn (`pnpm ui:add input-group`). Aturan shadcn melarang ikon yang diposisikan manual di atas `Input`.                                                                                                                                                    |
| Susunan form                                                                             | `FieldGroup`, `FieldSet`, `FieldLegend`                                                                                                             | Sudah ada                                                                                                                                                                                                                                                               |
| Pilihan QRIS, Virtual Account, E-wallet (judul saja)                                     | `RadioGroup`, `RadioGroupItem` di dalam `FieldLabel` > `Field` (pola kartu pilihan)                                                                 | Sudah ada. `FieldLabel` sudah punya gaya kartu dengan `has-data-[state=checked]:border-brand bg-secondary`, persis seperti desain.                                                                                                                                      |
| Checkbox S&K dan checkbox izin orang tua                                                 | `Checkbox` + `FieldLabel` dalam `Field orientation="horizontal"`                                                                                    | Sudah ada (`checkbox.tsx` sudah memperluas area sentuh ke 44 px lewat `after:-inset-3`)                                                                                                                                                                                 |
| Garis pemisah di ringkasan                                                               | `Separator`                                                                                                                                         | Sudah ada                                                                                                                                                                                                                                                               |
| Kondisi memuat                                                                           | `Skeleton`                                                                                                                                          | Sudah ada                                                                                                                                                                                                                                                               |
| Kartu kondisi Menunggu, Gagal, Waktu habis, Tidak ada pesanan                            | `PaymentStatusCard` (menyusun `Card` + ikon lucide + judul + penjelasan + tombol)                                                                   | Buat sendiri. PRD meminta kartu yang sama dengan Data pembeli (Card, border, radius 16, padding 24), bukan `Alert` (`Alert` selalu `role="alert"` dan radius/padding-nya beda) atau `Empty` (tanpa border kartu). Komponen hanya menyusun `Card`, tidak mengecat ulang. |
| Kartu persetujuan orang tua                                                              | `ParentConsentCard` (menyusun `Card` + `Field` + `Checkbox` + `Input`)                                                                              | Buat sendiri, komposisi saja                                                                                                                                                                                                                                            |
| Header halaman (kembali, judul, kode pesanan, langkah, hitung mundur)                    | `PaymentHeader` di `src/features/orders/components/`                                                                                                | Buat sendiri, khusus halaman ini (Keputusan A5). Bukan `LandingNavbar` dan bukan komponen di `components/shared`. Tombol kembali ke `/konser/<slug>` kalau ada pesanan, ke `/#jadwal` kalau tidak ada atau masih memuat (Keputusan no. 8).                              |
| Footer                                                                                   | Tidak ada                                                                                                                                           | Halaman ini tidak memakai `LandingFooter`. Cukup `PracticeNotice` dari `layout.tsx` (Keputusan K1).                                                                                                                                                                     |
| Hitung mundur                                                                            | `HoldCountdown` + hook `useHoldCountdown(holdUntil)`                                                                                                | Buat sendiri. Tidak ada komponen timer di shadcn.                                                                                                                                                                                                                       |
| Ringkasan pesanan                                                                        | `OrderSummaryCard`                                                                                                                                  | Buat sendiri, komposisi `Card` dari `getOrderSummary`                                                                                                                                                                                                                   |
| Bar bayar menempel di HP                                                                 | `PayBar`                                                                                                                                            | Buat sendiri, tata letak saja (`fixed bottom-0`, `lg:hidden`)                                                                                                                                                                                                           |
| Ikon                                                                                     | `lucide-react`: `ArrowLeft`, `Timer`, `Mail`, `MessageSquare`, `QrCode`, `Landmark`, `Wallet`, `Ticket`, `Lock`, `Clock`, `CircleAlert`, `TimerOff` | Sudah terpasang. Semua `aria-hidden`. Tombol kembali yang hanya berisi ikon diberi `aria-label`.                                                                                                                                                                        |

Token yang dipakai, semuanya dari `src/app/globals.css`, tanpa token baru dan tanpa mengubah `globals.css`:

- `bg-background`, `bg-card`, `bg-secondary` (Input `#111214`), `border-border`, `text-foreground`, `text-muted-foreground`
- `bg-primary`/`text-primary-foreground` untuk semua tombol utama
- `text-brand` (coral) hanya untuk angka dan ikon hitung mundur serta pilihan cara bayar yang terpilih (bawaan `FieldLabel` dan `RadioGroupItem`). Ikon tiket di ringkasan memakai `text-muted-foreground` (Keputusan A6).
- `text-destructive` (`#ff8a8a`) untuk ikon kartu Gagal dan Waktu habis serta pesan error isian
- `rounded-md` (8 px tombol dan input), `rounded-xl` (16 px kartu)
- `font-mono` hanya untuk kode pesanan dan hitung mundur. Semua angka rupiah (rincian, total, bar bayar) memakai Inter sesuai PRD, dengan `tabular-nums` supaya angkanya rata. Tanggal di subjudul ringkasan tetap Inter karena satu kalimat dengan nama konser, seperti desain (K2 membolehkan mono, tidak mewajibkan).

## File

| File                                                      | Baru atau diubah | Isinya                                                                                                                                                       |
| --------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/components/ui/input-group.tsx`                       | Baru             | Dari `pnpm ui:add input-group`, untuk isian Email dan WhatsApp berikon                                                                                       |
| `src/app/pembayaran/page.tsx`                             | Diubah           | Server Component. `metadata` judul "Pembayaran", membaca `searchParams` (`simulasi`), lalu merender `<PaymentPage simulateFailure={…} />`                    |
| `src/features/orders/components/payment-page.tsx`         | Baru             | `'use client'`. Membaca `useOrder()` dan `getConcert()`, memilih kondisi: memuat, tidak ada pesanan, waktu habis, sudah lunas (arahkan ke `/berhasil`), form |
| `src/features/orders/components/payment-header.tsx`       | Baru             | `PaymentHeader`: tombol kembali, `h1` "Dikit lagi, nih!", kode pesanan, "Langkah 2/2", slot hitung mundur                                                    |
| `src/features/orders/components/hold-countdown.tsx`       | Baru             | `'use client'`. "Tiketmu kami tahan [mm:ss] lagi." dengan `formatCountdown`, plus satu pengumuman `aria-live="polite"` saat sisa 1 menit                     |
| `src/features/orders/use-hold-countdown.ts`               | Baru             | Hook: sisa detik dihitung dari `holdUntil - Date.now()` tiap 1 detik (bukan dikurangi 1, supaya tetap benar setelah tab tidur), dan `expired`                |
| `src/features/orders/components/checkout-form.tsx`        | Baru             | `'use client'`. React Hook Form + `zodResolver(buyerSchema)`: Data pembeli, persetujuan orang tua, cara bayar, S&K, submit ke `payOrder`                     |
| `src/features/orders/components/parent-consent-card.tsx`  | Baru             | Kartu "Persetujuan orang tua" (muncul jika `needsParentConsent(birthDate)`)                                                                                  |
| `src/features/orders/components/payment-method-field.tsx` | Baru             | `RadioGroup` kartu QRIS, Virtual Account, E-wallet, judul dan ikon saja                                                                                      |
| `src/features/orders/components/order-summary-card.tsx`   | Baru             | Ringkasan dari `getOrderSummary(concert, order.selection)`, slot untuk S&K dan tombol di desktop                                                             |
| `src/features/orders/components/pay-bar.tsx`              | Baru             | Bar bawah HP: "Total tagihan" + `formatRupiah(summary.total)` + tombol "Bayar Sekarang"                                                                      |
| `src/features/orders/components/payment-status-card.tsx`  | Baru             | Kartu kondisi: Menunggu, Gagal, Waktu habis, Tidak ada pesanan                                                                                               |
| `src/features/orders/components/payment-skeleton.tsx`     | Baru             | `Skeleton` seukuran header, kartu Data pembeli, dan ringkasan                                                                                                |
| `src/features/orders/data/payment-copy.ts`                | Baru             | Semua teks halaman: dari PRD, plus label, judul, placeholder, dan petunjuk dari desain yang lolos Keputusan A8                                               |
| `src/features/orders/order-store.ts`                      | Diubah (bersama) | Hanya mengekspor `STORAGE_KEY` dengan nama `ORDER_STORAGE_KEY` (Keputusan A1). Perilaku tidak berubah.                                                       |
| `src/features/orders/index.ts`                            | Diubah (bersama) | Menambah ekspor `PaymentPage`, `ORDER_STORAGE_KEY`, dan `HOLD_MINUTES` (dipakai fixture supaya tidak menulis angka 15)                                       |
| `src/features/orders/components/checkout-form.test.tsx`   | Baru             | Vitest + Testing Library: pesan error, kartu orang tua, klik ganda, isian bertahan setelah gagal                                                             |
| `src/features/orders/use-hold-countdown.test.ts`          | Baru             | Vitest + fake timers: 15:00, berkurang, `expired` di 00:00                                                                                                   |
| `tests/e2e/fixtures/order.ts`                             | Baru             | Milik issue #3, dipakai ulang #4 (Keputusan A1, A2). Pembuat pesanan dummy `buildTestOrder` dan `seedOrder(page, state)`.                                    |
| `tests/e2e/pembayaran.spec.ts`                            | Baru             | Tes alur per kondisi di 390 px dan 1280 px, termasuk tidak ada scroll samping di 360 px                                                                      |
| `tests/e2e/aksesibilitas.spec.ts`                         | Diubah (bersama) | Kasus `/pembayaran` tanpa pesanan tetap ada, ditambah kasus `/pembayaran` dengan `seedOrder(page, 'aktif')` (Keputusan no. 7)                                |
| `CHANGELOG.md`                                            | Diubah (bersama) | Satu baris di "Belum dirilis"                                                                                                                                |
| `docs/design/03-pembayaran-hp.html`                       | Baru             | HTML Stitch versi HP, sudah ada di branch ini                                                                                                                |
| `docs/design/03-pembayaran-desktop.html`                  | Baru             | HTML Stitch versi desktop, sudah ada di branch ini                                                                                                           |
| `docs/plan/PLAN-pembayaran.md`                            | Diubah           | Status dan Hasil                                                                                                                                             |

Semua impor lintas fitur lewat `@/features/concerts`. `src/app/pembayaran/page.tsx` hanya mengimpor dari `@/features/orders`. Tidak ada pembuat data dummy di `src/` (Keputusan A2).

### Berkas bersama dan urutan merge

Urutan merge mengikuti alur: #2, lalu #3, lalu #4 (Keputusan A4).

- Sebelum dinyatakan selesai, branch ini di-rebase ke `main` yang sudah berisi merge #2. Konflik diselesaikan saat itu.
- Berkas bersama yang mungkin bentrok: `src/features/orders/index.ts`, `src/features/orders/order-store.ts` (#2 memanggil `createOrder`), `CHANGELOG.md`, `tests/e2e/aksesibilitas.spec.ts`, dan `docs/design/README.md` (diperbarui saat merge, tidak di branch ini).
- Komponen shadcn `empty` ditambahkan oleh #2. Halaman ini tidak memakainya, jadi tidak ada ketergantungan.
- `ORDER_STORAGE_KEY` dan `tests/e2e/fixtures/order.ts` dibuat di sini. Issue #4 memakainya setelah rebase ke hasil merge #3.

## Kondisi

Urutan prioritas di `PaymentPage` (yang pertama cocok yang tampil):

| Kondisi                     | Kapan                                                                                                                            | Yang dilihat pengguna                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Memuat                      | `useOrder()` masih `undefined` (render server dan sebelum hidrasi)                                                               | Header tanpa kode pesanan dan `Skeleton` seukuran kartu. Tanpa teks palsu. `aria-busy="true"` di `main`.                                                                                                                                                                                                                                                                                                                                                                      |
| Kosong: tidak ada pesanan   | `useOrder()` `null`, `concertSlug` tidak ada di `concerts`, atau semua baris ringkasan kosong (misalnya hanya kategori sold-out) | Kartu menggantikan form: ikon `Ticket` teks sekunder, "Belum ada pesanan.", "Pilih kota dan tiketmu dulu, ya.", tombol "Lihat Jadwal" ke `/#jadwal` (Keputusan A11). Hitung mundur dan bar bayar tidak tampil.                                                                                                                                                                                                                                                                |
| Sudah lunas                 | `order.status === 'paid'` (misalnya kembali dengan tombol Back)                                                                  | `router.replace('/berhasil')`. Selama berpindah, tampil kondisi memuat.                                                                                                                                                                                                                                                                                                                                                                                                       |
| Waktu habis                 | `Date.now() >= order.holdUntil`, saat dibuka atau saat hitung mundur mencapai 00:00, atau `payOrder` menolak `expired`           | Sesuai PRD: kartu menggantikan form, ikon `TimerOff` warna `destructive`, "Waktunya habis.", "Pilih tiket lagi, ya.", tombol "Pilih Tiket Lagi" ke `/konser/<slug>`. `role="alert"`. Fokus pindah ke judul kartu. Strip dan pill hitung mundur disembunyikan.                                                                                                                                                                                                                 |
| Form aktif                  | Pesanan `waiting`, waktu masih ada                                                                                               | Sesuai desain: header, hitung mundur, Data pembeli, cara bayar (QRIS terpilih), ringkasan, S&K, tombol bayar. Tanpa footer (K1).                                                                                                                                                                                                                                                                                                                                              |
| Waktu hampir habis          | Sisa waktu mencapai 1 menit                                                                                                      | Tanpa tampilan tambahan. Satu pengumuman `aria-live="polite"`: "Tiketmu kami tahan 01:00 lagi." Hitung mundur tidak diumumkan tiap detik.                                                                                                                                                                                                                                                                                                                                     |
| Error isian                 | Submit atau isian disentuh dengan nilai salah                                                                                    | Pesan dari `buyerSchema` apa adanya di bawah isian (`FieldError`), `aria-invalid` di kontrol, `data-invalid` di `Field`, fokus ke isian salah pertama (bawaan RHF).                                                                                                                                                                                                                                                                                                           |
| Pembeli di bawah 18 tahun   | `needsParentConsent(birthDate)` benar                                                                                            | Sesuai PRD: kartu "Persetujuan orang tua" di bawah kartu Data pembeli, tanpa ikon, "Kamu di bawah 18 tahun, jadi perlu izin dulu.", checkbox izin dan isian nomor WhatsApp orang tua. Label: "Orang tua/wali menyetujui keikutsertaan saya di konser ini." dan "Nomor WhatsApp orang tua / wali". Hilang jika umur 18 ke atas, dan kedua nilainya dikosongkan.                                                                                                                |
| Nonaktif / Menunggu         | Setelah submit valid, selama `payOrder` belum selesai                                                                            | Sesuai PRD: kartu di atas form, ikon `Clock` teks sekunder, "Lagi nunggu pembayaranmu.", "Halaman ini update sendiri, kok.", `role="status"`. Tombol bayar `disabled` di HP dan desktop. Isian tetap terisi. Fokus tidak dipindah.                                                                                                                                                                                                                                            |
| Gagal                       | `payOrder` menolak `declined` (`?simulasi=gagal`)                                                                                | Kartu di atas form: ikon `CircleAlert` warna `destructive`, "Pembayarannya belum berhasil.", "Coba lagi atau ganti metode, yuk.", tombol "Coba Lagi" dan "Ganti Metode". `role="alert"`. Isian tetap. Tombol bayar aktif lagi. "Coba Lagi" mengirim ulang form, dan tetap gagal selama `?simulasi=gagal` ada di URL. "Ganti Metode" memindahkan fokus ke radio cara bayar yang terpilih dan menggulir ke "Pilih cara bayar". Kartu tetap tampil sampai pembeli membayar lagi. |
| Berhasil                    | `payOrder` selesai, status `paid`                                                                                                | `router.push('/berhasil')`. Halaman berhasil dikerjakan issue #4.                                                                                                                                                                                                                                                                                                                                                                                                             |
| Klik ganda "Bayar Sekarang" | Klik berkali-kali, Enter berkali-kali, atau klik di bar HP lalu di kartu desktop                                                 | Tombol langsung `disabled` setelah submit pertama, dan `payOrder` memakai promise yang sama untuk pesanan yang sama. Satu tagihan.                                                                                                                                                                                                                                                                                                                                            |
| Gagal muat halaman          | Error tak terduga saat render                                                                                                    | Ditangani `src/app/error.tsx` yang sudah ada.                                                                                                                                                                                                                                                                                                                                                                                                                                 |

Tata letak: satu kolom sampai di bawah `lg`, isian Data pembeli dua kolom mulai `md` (768 px), dua kolom halaman (7/5) mulai `lg` (1024 px). Bar bayar menempel hanya di bawah `lg`, dan `main` diberi ruang bawah setinggi bar supaya isi dan `PracticeNotice` tidak tertutup.

## Pengujian dengan data dan state dummy

Tujuannya: halaman ini bisa diuji di browser dan dengan tes tanpa lewat `/konser/[slug]` (issue #2 dikerjakan bersamaan dan belum tentu jadi). Semua pembuat data dummy ada di `tests/` (Keputusan A2). Tidak ada query `?demo=`, flag, atau route dummy di aplikasi (Keputusan A3).

### Sumber data

Pesanan disimpan `order-store.ts` di `sessionStorage` dengan kunci `ORDER_STORAGE_KEY` (nilainya `konser-wali-demo:order:v1`), bentuknya `Order` (`id`, `concertSlug`, `selection`, `holdUntil`, `status`, `buyerName?`). Halaman ini cukup membaca kunci itu, jadi menyiapkan pesanan sama dengan menulis JSON `Order` yang valid ke kunci tersebut sebelum halaman dibuka.

### Fixture Playwright bersama: `tests/e2e/fixtures/order.ts`

Milik issue #3, dipakai ulang oleh #4 (Keputusan A1).

```ts
import type { Page } from '@playwright/test'
import { HOLD_MINUTES, ORDER_STORAGE_KEY, type Order } from '@/features/orders'

export type TestOrderState =
  | 'aktif' // jakarta, { festival: 2 }, holdUntil = now + HOLD_MINUTES
  | 'hampir-habis' // sama, holdUntil = now + 30 detik
  | 'habis' // sama, holdUntil = now - 60 detik
  | 'lunas' // sama, status 'paid', buyerName 'Rangga Pratama'
  | 'kota-tidak-ada' // concertSlug 'medan', untuk kondisi kosong
  | 'kategori-habis' // jakarta, { 'tribun-reguler': 1 } (sold-out), ringkasan kosong
  | 'campuran' // jakarta, { festival: 1, 'tribun-vip': 1 }, cek beberapa baris

export function buildTestOrder(state: TestOrderState, now: number): Order
export async function seedOrder(
  page: Page,
  state: TestOrderState,
): Promise<void>
export async function seedRawOrder(page: Page, text: string): Promise<void> // JSON rusak
```

`seedOrder` memakai `page.addInitScript` supaya nilainya sudah ada sebelum skrip halaman jalan:

```ts
await page.addInitScript(
  ([key, value]) => window.sessionStorage.setItem(key, value),
  [ORDER_STORAGE_KEY, JSON.stringify(buildTestOrder(state, Date.now()))],
)
```

- Semua nilai dari data yang ada: slug dan kategori dari `concerts`, `HOLD_MINUTES` dari `@/features/orders`, format `id` mengikuti `createOrder` (`WALI-260614-xxxx`), nama pembeli dari `orders.test.ts`. Harga tidak ditulis, karena dihitung `getOrderSummary` (2× Festival Jakarta = Rp 350.000 + Rp 15.000 = Rp 365.000, sama dengan desain dan `orders.test.ts`).
- "30 detik" dan "60 detik" hanya angka uji di fixture, bukan angka di halaman.
- Playwright membaca alias `@/` dari `tsconfig.json`. Yang diimpor hanya konstanta dan tipe, tidak ada kode browser.
- Waktu dikendalikan dengan `page.clock` (Playwright 1.65), jadi tes waktu habis tidak menunggu 15 menit. Tes berjalan di build produksi (`pnpm start`, sesuai `playwright.config.ts`).

### State dummy yang dibutuhkan

| Kondisi                   | Cara menyiapkan                                                                                                                                                                              |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pesanan aktif             | `seedOrder(page, 'aktif')` → hitung mundur mulai 15:00, ringkasan Rp 365.000                                                                                                                 |
| Tanpa pesanan             | Tanpa seed, `seedOrder(page, 'kota-tidak-ada')`, `seedOrder(page, 'kategori-habis')`, dan `seedRawOrder(page, '{rusak')` (`readOrder` menghapusnya)                                          |
| Waktu hampir habis        | `seedOrder(page, 'hampir-habis')`, atau `'aktif'` + `page.clock.fastForward('14:00')` untuk cek pengumuman 01:00 muncul sekali di region `aria-live`                                         |
| Waktu sudah habis         | Saat dibuka: `seedOrder(page, 'habis')`. Saat sedang dibuka: `page.clock.install()`, `seedOrder(page, 'aktif')`, lalu `page.clock.fastForward('15:00')`. Cek strip/pill hitung mundur hilang |
| Menunggu                  | `'aktif'`, isi form valid, submit, lalu cek kartu selama jeda `payOrder` (1200 ms). Jam ditahan dengan `page.clock`.                                                                         |
| Gagal                     | `'aktif'` + buka `/pembayaran?simulasi=gagal`. Cek "Coba Lagi" gagal lagi, "Ganti Metode" memindahkan fokus ke radio terpilih, dan isian tetap terisi                                        |
| Pembeli di bawah 18 tahun | `'aktif'`, isi Tanggal lahir dengan tahun `today - 15` (cara yang sama dengan `orders.test.ts`), lalu ubah ke `today - 20` untuk cek kartu hilang dan nilainya kosong saat muncul lagi       |
| Klik ganda                | `'aktif'`, form valid, `dblclick()` dan `Enter` dua kali, lalu cek hanya satu kartu Menunggu dan satu navigasi ke `/berhasil`                                                                |
| Sudah lunas               | `seedOrder(page, 'lunas')` → diarahkan ke `/berhasil`                                                                                                                                        |
| Beberapa kategori         | `seedOrder(page, 'campuran')` untuk cek baris ringkasan dan total                                                                                                                            |
| Audit aksesibilitas       | `aksesibilitas.spec.ts`: `/pembayaran` tanpa seed (kosong) dan dengan `seedOrder(page, 'aktif')` (form)                                                                                      |

### Vitest

Tes komponen di `src/**/*.test.tsx` tidak memakai fixture Playwright. `jsdom` sudah punya `sessionStorage`, jadi pesanan disiapkan dengan fungsi asli `createOrder(getConcert('jakarta'), { festival: 2 })`, atau `createOrder(…, Date.now() - 16 * 60_000)` untuk waktu habis, sama seperti `orders.test.ts` sekarang. `vi.useFakeTimers()` dipakai untuk hitung mundur dan jeda `payOrder`. Klik ganda diuji dengan memastikan tombol `disabled` setelah klik pertama dan hanya ada satu kartu Menunggu.

### Cek manual di browser

Pakai cuplikan DevTools di `pnpm dev` (Keputusan A3). Nilainya disalin dari state `aktif` di fixture:

```js
sessionStorage.setItem(
  'konser-wali-demo:order:v1',
  JSON.stringify({
    id: 'WALI-260614-0001',
    concertSlug: 'jakarta',
    selection: { festival: 2 },
    holdUntil: Date.now() + 15 * 60_000,
    status: 'waiting',
  }),
)
```

Untuk state lain, ubah `holdUntil`, `status`, atau `concertSlug` sesuai tabel di atas, lalu muat ulang halaman. Cuplikan lengkap per state ditulis di bagian Hasil. Fixture tetap sumber kebenarannya.

### Supaya tidak bocor ke pengguna produksi

- Tidak ada kode dummy di `src/`. Pembuat pesanan hanya ada di `tests/e2e/fixtures/order.ts`, dan seed lewat `addInitScript` hanya jalan di Playwright.
- Satu-satunya perubahan di `src/` untuk pengujian adalah ekspor `ORDER_STORAGE_KEY` dan `HOLD_MINUTES`, keduanya konstanta yang sudah dipakai aplikasi.
- `?simulasi=gagal` memang diminta issue dan berlaku di semua build. Aplikasi ini seluruhnya simulasi (ada `PracticeNotice` di setiap halaman), jadi tidak ada pembayaran sungguhan yang bisa dipalsukan.
- Data pembeli tidak disimpan ke `sessionStorage`. Hanya `buyerName` yang disimpan `payOrder`, seperti sekarang.

## Janggal dan pertanyaan

Tidak ada pertanyaan terbuka.

Temuan di luar issue ini, dicatat untuk ditindaklanjuti terpisah:

- Kontras garis tepi kontrol (`--border`/`--input` `#363739` di atas Card `#07080a`) sekitar 1,7:1, di bawah 3:1 untuk komponen UI (WCAG 1.4.11). `globals.css` tidak diubah di issue ini (Keputusan A7).
- Format kode pesanan di `docs/API.md` (`WALI-8921`) berbeda dengan `createOrder` dan desain (`WALI-260614-8921`). Halaman menampilkan `order.id` apa adanya (Keputusan A12).
- `docs/design/README.md` perlu menyebut `03-pembayaran-hp.html` dan `03-pembayaran-desktop.html` saat merge (Keputusan A13).

## Keputusan (2026-12-21)

Keputusan pemilik projek setelah review rencana #2, #3, dan #4. Nomor dalam kurung merujuk ke pertanyaan di versi rencana sebelumnya.

- **A1, khusus #3 (dulu no. 17):** `ORDER_STORAGE_KEY` diekspor dari `order-store.ts` dan diekspor ulang lewat `@/features/orders`. Fixture bersama `tests/e2e/fixtures/order.ts` milik issue ini dan dipakai ulang #4.
- **A2, khusus #3 (dulu no. 16, 17):** pembuat pesanan dummy dipindah dari `src/features/orders/demo-orders.ts` ke fixture. Tidak ada `buildDemoOrder` di `src/`. Tes Vitest memakai `createOrder` dan `payOrder` yang asli.
- **A3 (dulu no. 16):** cek manual memakai cuplikan DevTools. Pilihan `?demo=<state>` dibatalkan.
- **A4 (dulu no. 17, 18):** urutan merge #2, #3, #4. Branch ini di-rebase ke hasil merge #2 sebelum selesai, dan konflik berkas bersama diselesaikan saat itu.
- **A5, khusus #3 (dulu no. 15):** `PaymentHeader` dibuat di `src/features/orders/components/`. Komponen juga ditaruh di sana, bukan fitur baru `checkout`. Footer dijawab K1.
- **A6 (dulu no. 8):** coral hanya untuk hitung mundur dan pilihan cara bayar terpilih. Ikon tiket di ringkasan memakai `text-muted-foreground`. Cincin fokus memakai `ring` bawaan.
- **A7 (dulu no. 13, 14):** `outline-subtle` diganti `border-border`/`Separator`. Kontras garis tepi kontrol (sekitar 1,7:1) dicatat sebagai temuan untuk issue terpisah, dan `globals.css` tidak diubah. Bayangan inset dilewati.
- **A8, khusus #3 (dulu no. 3, 4):** label, judul bagian, placeholder, dan petunjuk dari desain disimpan di `src/features/orders/data/payment-copy.ts`. Cara bayar hanya menampilkan judul QRIS, Virtual Account, dan E-wallet, tanpa deskripsi dan daftar merek. Bagian petunjuk yang menambah aturan atau janji baru juga tidak dipakai, jadi petunjuk Nama menjadi "Minimal 3 karakter." (tanpa "sesuai KTP/kartu pelajar") dan petunjuk WhatsApp menjadi "Diawali 08 atau +62." (tanpa "untuk update penting konser").
- **A9 (dulu no. 7):** kalimat checkbox S&K tidak menyebut refund dan tidak bertautan: "Saya setuju dengan Syarat & Ketentuan serta Kebijakan Privasi acara ini."
- **A11 (dulu no. 10):** "Lihat Jadwal" menuju `/#jadwal`. Tombol kembali di halaman ini dijawab no. 8 di bawah.
- **A12 (dulu no. 20):** halaman menampilkan `order.id` apa adanya. Perbedaan format dengan `docs/API.md` dicatat sebagai temuan di luar issue ini.
- **A13:** HTML Stitch disimpan di `docs/design/03-pembayaran-hp.html` dan `docs/design/03-pembayaran-desktop.html`. `docs/design/README.md` diperbarui saat merge.
- **Khusus #3 (dulu no. 1, 2, 6):** kartu Menunggu, kondisi Waktu habis, dan kartu persetujuan orang tua mengikuti PRD, bukan Stitch.
- **Khusus #3 (dulu no. 5):** pesan error memakai `buyerSchema` apa adanya.
- **Khusus #3 (dulu no. 11):** pesanan berstatus `paid` yang membuka `/pembayaran` diarahkan ke `/berhasil`.
- **Khusus #3 (dulu no. 21):** tanggal lahir memakai `Input type="date"`.
- **Khusus #3 (dulu no. 22):** dua kolom halaman mulai `lg` (1024 px), isian dua kolom mulai `md` (768 px), bar bayar menempel hanya di bawah `lg`.
- **Ketergantungan (dulu no. 19):** tujuan `/konser/<slug>` (#2) dan `/berhasil` (#4) cukup dicek URL-nya. Pengujian halaman ini tidak bergantung pada isi kedua halaman itu.

Jawaban pertanyaan terbuka, dan rencana disetujui. Nomor merujuk ke daftar pertanyaan versi sebelumnya.

- **K1 (no. 1):** tidak ada footer di halaman pembayaran. Cukup `PracticeNotice` dari layout, dan `LandingFooter` tidak dipakai.
- **K2 (no. 9, menjawab A14):** rupiah memakai Inter sesuai PRD. Kode pesanan dan hitung mundur tetap mono. Tanggal boleh mono seperti landing.
- **No. 2:** "Coba Lagi" tetap gagal selama `?simulasi=gagal` ada di URL.
- **No. 3:** "Ganti Metode" memindahkan fokus ke radio cara bayar yang terpilih dan menggulir ke "Pilih cara bayar". Kartu Gagal tetap tampil sampai pembeli membayar lagi.
- **No. 4:** saat sisa 1 menit, satu pengumuman `aria-live="polite"` dengan teks PRD "Tiketmu kami tahan 01:00 lagi.", tanpa tampilan tambahan.
- **No. 5:** label persetujuan orang tua memakai teks Stitch "Orang tua/wali menyetujui keikutsertaan saya di konser ini." dan "Nomor WhatsApp orang tua / wali". Kedua nilainya dikosongkan saat kartu hilang.
- **No. 6:** strip dan pill hitung mundur disembunyikan saat kartu waktu habis tampil.
- **No. 7:** `aksesibilitas.spec.ts` mempertahankan kasus kosong dan menambah kasus `/pembayaran` dengan `seedOrder(page, 'aktif')`.
- **No. 8:** tombol kembali menuju `/konser/<slug>` kalau ada pesanan, dan `/#jadwal` kalau tidak ada pesanan atau masih memuat.
- **No. 10:** pemangkasan petunjuk Nama ("Minimal 3 karakter.") dan WhatsApp ("Diawali 08 atau +62.") disetujui.

## Langkah

1. Rencana sudah `DISETUJUI`. Tunggu perintah "lanjut implementasi" dari coordinator. Sampai saat itu belum ada perubahan di `src/` atau `tests/`.
2. Baca `node_modules/next/dist/docs/app/api-reference/file-conventions/page.md` (bagian `searchParams`) dan panduan Server/Client Component sebelum menulis kode.
3. `pnpm ui:add input-group`. Cek `git diff` bahwa hanya `src/components/ui/input-group.tsx` yang bertambah.
4. Ekspor `ORDER_STORAGE_KEY` dari `order-store.ts`, lalu `ORDER_STORAGE_KEY` dan `HOLD_MINUTES` dari `index.ts`. Buat fixture `tests/e2e/fixtures/order.ts`. Jalankan `pnpm test` dan `pnpm typecheck`.
5. `useHoldCountdown` + tesnya.
6. `src/app/pembayaran/page.tsx` dan `PaymentPage` dengan kondisi memuat, tidak ada pesanan, dan sudah lunas. Cek di 390 px tanpa seed.
7. `PaymentHeader` + `HoldCountdown` di 390 px (strip di bawah header), termasuk tujuan tombol kembali dan pengumuman sisa 1 menit.
8. Kartu Data pembeli (`CheckoutForm` dengan RHF + Zod), 390 px, satu kolom.
9. `ParentConsentCard`, termasuk mengosongkan nilai izin dan nomor orang tua saat kartu hilang.
10. `PaymentMethodField` (judul dan ikon saja).
11. `OrderSummaryCard`, kartu S&K, dan `PayBar` di 390 px. Total di ringkasan dan bar memakai satu nilai `summary.total`.
12. Cek 360 px: tidak ada scroll ke samping, bar bawah tidak menutupi isi atau `PracticeNotice`.
13. Lebarkan: isian dua kolom mulai `md`, lalu mulai `lg` header 72 px dengan pill hitung mundur, grid 7/5, S&K dan tombol di kartu ringkasan `sticky`, bar bawah hilang.
14. Interaksi: submit ke `payOrder` dengan `fail` dari `?simulasi=gagal`, kartu Menunggu, Gagal (Coba Lagi tetap gagal dengan `?simulasi=gagal`, Ganti Metode memindahkan fokus), Waktu habis (strip dan pill hitung mundur disembunyikan), navigasi ke `/berhasil`, pencegahan klik ganda, fokus dan pengumuman pembaca layar.
15. Tes komponen `checkout-form.test.tsx`, tes Playwright `pembayaran.spec.ts` untuk semua state dummy, dan kasus `/pembayaran` dengan pesanan aktif di `aksesibilitas.spec.ts`.
16. Rebase ke `main` yang sudah berisi merge #2. Selesaikan konflik di berkas bersama (`src/features/orders/index.ts`, `order-store.ts`, `CHANGELOG.md`, `tests/e2e/aksesibilitas.spec.ts`).
17. Jalankan `pnpm check`, `pnpm build`, `pnpm a11y`, dan `pnpm test:e2e` setelah rebase.
18. Buka di browser pada 360, 390, dan 1280 px, bandingkan dengan `docs/design/03-pembayaran-hp.png` dan `03-pembayaran-desktop.png` dari atas ke bawah. Coba seluruh alur hanya dengan keyboard (Tab, Shift+Tab, Space di checkbox, panah di radio, Enter di tombol).
19. Isi bagian Hasil (termasuk cuplikan DevTools per state dan temuan kontras garis tepi serta format `order.id` untuk issue terpisah), ubah status jadi `SELESAI`, tambah satu baris di `CHANGELOG.md`. Catat bahwa `docs/design/README.md` perlu menyebut kedua file HTML saat merge.

## Selesai jika

- [x] Setiap isian yang salah punya pesan di bawahnya, sesuai PRD dan `buyerSchema`
- [x] Pembeli di bawah 18 tahun diminta persetujuan dan kontak orang tua, dengan kartu sesuai PRD
- [x] Hitung mundur berjalan dari 15 menit, diumumkan sekali saat sisa 1 menit, dan ada pesan saat waktunya habis (strip dan pill hitung mundur disembunyikan)
- [x] Total di ringkasan sama dengan total di tombol bayar
- [x] Menekan "Bayar Sekarang" berkali-kali tidak membuat tagihan ganda
- [x] Kondisi menunggu, gagal, dan waktu habis memakai kartu yang sama dengan form, sesuai tabel "Kondisi selain form" di PRD, dan diumumkan ke pembaca layar
- [x] Isian tidak hilang saat pembayaran gagal, "Coba Lagi" tetap gagal selama `?simulasi=gagal` ada, dan "Ganti Metode" memindahkan fokus ke radio cara bayar terpilih
- [x] Tanpa pesanan, halaman mengajak kembali memilih tiket lewat "Lihat Jadwal" ke `/#jadwal`
- [x] Pesanan yang sudah lunas diarahkan ke `/berhasil`
- [x] `/pembayaran?simulasi=gagal` menampilkan kondisi gagal
- [x] Semua kondisi bisa diuji tanpa melewati `/konser/[slug]`, dan tidak ada kode dummy di `src/`
- [x] Cara bayar hanya menampilkan judul, tanpa daftar merek
- [x] Tombol kembali menuju `/konser/<slug>` saat ada pesanan dan `/#jadwal` saat tidak ada
- [x] Tanpa footer, rupiah memakai Inter, kode pesanan dan hitung mundur memakai mono
- [x] Tidak ada scroll ke samping di 360 px, sesuai desain di 390 px dan 1280 px
- [x] Bisa dipakai penuh dengan keyboard, fokus terlihat, area sentuh minimal 44 px
- [x] Branch sudah di-rebase ke hasil merge #2
- [x] `pnpm check`, `pnpm build`, `pnpm a11y` lolos, termasuk audit `/pembayaran` dengan pesanan aktif

## Hasil

Dikerjakan 2026-12-21. Status `SELESAI`. Di-merge ke `main` lokal 2026-12-21 dengan urutan #2, #3, #4 (A4). Setelah rebase dan merge, `pnpm check`, `pnpm build`, dan seluruh `pnpm test:e2e` (termasuk `aksesibilitas`) lolos lagi di #3 dan #4, dan alur detail → pembayaran → berhasil dicoba di Chromium pada 390 dan 1280 px. Rebase hanya berkonflik di `CHANGELOG.md`. Setelah rebase: Vitest 43 tes dan e2e 39 tes lolos (langkah 16–17).

### Cek yang dijalankan

| Cek                                       | Hasil                                                                                                                                                                                                         |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`                              | Lolos: Prettier, ESLint `--max-warnings=0`, `tsc`, Vitest 5 file / 30 tes (termasuk `checkout-form.test.tsx` 8 tes dan `use-hold-countdown.test.ts` 3 tes)                                                    |
| `pnpm build`                              | Lolos. `/pembayaran` dinamis (ƒ) karena membaca `searchParams`                                                                                                                                                |
| `pnpm a11y` (dengan kunci Playwright)     | Lolos, 5 halaman, termasuk `Pembayaran` kosong dan `Pembayaran dengan pesanan aktif`                                                                                                                          |
| `pnpm test:e2e` (dengan kunci Playwright) | Lolos, 29 tes: `pembayaran.spec.ts` (24) dan `aksesibilitas.spec.ts` (5)                                                                                                                                      |
| Browser, `pnpm dev` port 3103             | 360, 390, 1280 px untuk `aktif`, tanpa pesanan, `habis`, `lunas`. `scrollWidth` sama dengan lebar layar di 360 px. Tata letak dibandingkan dengan `03-pembayaran-hp.png` dan `03-pembayaran-desktop.png`      |
| Keyboard saja, 390 dan 1280 px            | Tab dari tautan lewati ke konten, tombol kembali, keempat isian, radio (panah), S&K (Space), tombol bayar (Enter). Fokus terlihat. Error memindah fokus ke isian pertama, Gagal memindah fokus ke judul kartu |

Yang diuji di `pembayaran.spec.ts`, di 390 dan 1280 px: form aktif (kode pesanan, hitung mundur, QRIS terpilih, tombol kembali, total sama, tanpa footer), error isian, kartu orang tua dan pengosongannya, klik ganda (satu kartu Menunggu, tombol `disabled`, lalu `/berhasil` dan status `paid`), Gagal (`Enter`, fokus ke judul, isian tetap, "Coba Lagi" gagal lagi, "Ganti Metode" fokus ke QRIS lalu panah ke Virtual Account), dan waktu habis saat halaman terbuka dengan `page.clock` (pengumuman 01:00 muncul sekali dan tidak berubah 20 detik kemudian, lalu kartu Waktu habis, fokus ke judul, strip dan pill hilang). Di 390 px: `habis` saat dibuka, `hampir-habis`, `lunas`, `campuran`, empat kondisi kosong (tanpa seed, `kota-tidak-ada`, `kategori-habis`, JSON rusak), tanpa scroll samping di 360 px untuk tiga kondisi, urutan Tab, dan tinggi target ≥ 44 px.

Belum dijalankan:

- Pembaca layar sungguhan (VoiceOver/NVDA). Yang dicek hanya `role="status"`, `role="alert"`, dan isi region `aria-live` lewat Playwright.
- Enter dua kali dan klik di bar HP lalu kartu desktop tidak diuji terpisah. Yang diuji `dblclick()`, ditambah tes Vitest bahwa `payOrder` mengembalikan promise yang sama.
- Halaman tidak dibuka lagi di browser setelah perubahan terakhir (`aria-labelledby` di radio, tes). Perubahan itu tidak mengubah tampilan, dan e2e setelahnya lolos.

### Temuan saat implementasi

- axe menandai radio cara bayar "Buttons must have discernible text", karena `<label for>` tidak dihitung axe untuk `<button>` Radix. Diperbaiki dengan `aria-labelledby` ke teks judul cara bayar.
- Radix RadioGroup memilih dengan panah hanya kalau tombolnya ditahan sebentar. `keyboard.press` di Playwright terlalu cepat, jadi tes memakai `keyboard.down`, jeda 80 ms, lalu `up`. Di browser sungguhan normal.
- `getByRole('alert')` juga menemukan pengumum rute Next (`__next-route-announcer__`), dan ada region toast `aria-live="polite"` di layout. Tes memfilter berdasarkan isi.

### Perbedaan dengan desain dan rencana

- **`InputGroup` diubah**: `src/components/ui/input-group.tsx` (baru dari `pnpm ui:add input-group`) diganti dari `h-9` dan `bg-transparent dark:bg-input/30` ke `h-11 bg-secondary`, supaya sama dengan `Input` projek (44 px, latar sama). Mohon direview, karena ini mengubah file shadcn. `textarea.tsx` ikut ditambahkan sebagai dependensinya.
- **`use-is-desktop.ts`** ditambahkan (tidak ada di daftar file). Checkbox S&K dan tombol bayar hanya dirender sekali, di kartu ringkasan desktop atau di bar HP, supaya tidak ada dua isian dengan id dan nilai yang sama.
- **Bar bayar `sticky`, bukan `fixed`**, jadi `main` tidak perlu ruang bawah tambahan dan `PracticeNotice` tidak tertutup.
- **Berhasil memakai `router.replace('/berhasil')`**, bukan `push`. Setelah `payOrder` selesai, pesanan berstatus `paid` dan halaman mengarahkan lewat jalur yang sama dengan pesanan lunas, jadi tombol Back tidak kembali ke form yang sudah dibayar.
- **Isian tetap aktif saat Menunggu**, hanya tombol bayar yang `disabled` (sesuai tabel Kondisi: "Isian tetap terisi").
- **Kartu status digulir ke layar** saat Menunggu atau Gagal muncul, karena kartu ada di atas form dan tombol bayar di bawah.
- **Fixture memakai impor langsung** (`@/features/orders/order-store`, `rules`, `@/features/concerts/data/concerts`), bukan `@/features/orders`, supaya Playwright tidak memuat komponen React di Node. Bentuk fungsi tetap seperti rencana, ditambah state `lunas-satu`, `lunas-campuran`, `lunas-tanpa-nama` untuk #4 dan parameter `now` opsional.
- Label isian memakai `FieldLabel` bawaan 14 px medium (desain 15 px semibold). Teks S&K tidak abu-abu. Jarak header kartu sedikit lebih besar dari Stitch karena padding `Card` bawaan.
- Sesuai keputusan: cincin fokus `ring` bawaan (bukan coral), rupiah Inter (bukan mono), cara bayar tanpa deskripsi, kartu Menunggu/Waktu habis/orang tua dari PRD.

### Cuplikan DevTools per state

Jalankan di konsol `http://localhost:3000/pembayaran`, lalu muat ulang. Nilainya disalin dari fixture.

```js
const order = (patch = {}) =>
  sessionStorage.setItem(
    'konser-wali-demo:order:v1',
    JSON.stringify({
      id: 'WALI-260614-8921',
      concertSlug: 'jakarta',
      selection: { festival: 2 },
      holdUntil: Date.now() + 15 * 60_000,
      status: 'waiting',
      ...patch,
    }),
  )

order() // aktif
order({ holdUntil: Date.now() + 30_000 }) // hampir habis
order({ holdUntil: Date.now() - 60_000 }) // waktu habis
order({ status: 'paid', buyerName: 'Rangga Pratama' }) // lunas → /berhasil
order({ concertSlug: 'medan' }) // kosong: konser tidak dikenal
order({ selection: { 'tribun-reguler': 1 } }) // kosong: hanya kategori habis
order({ selection: { festival: 1, 'tribun-vip': 1 } }) // beberapa kategori
sessionStorage.setItem('konser-wali-demo:order:v1', '{rusak') // kosong: data rusak
sessionStorage.removeItem('konser-wali-demo:order:v1') // kosong
```

Gagal: state aktif, lalu buka `/pembayaran?simulasi=gagal`.

### Untuk issue terpisah dan saat merge

- Kontras garis tepi kontrol sekitar 1,7:1 (di bawah 3:1, WCAG 1.4.11). `globals.css` tidak diubah (A7).
- Format kode pesanan di `docs/API.md` (`WALI-8921`) berbeda dengan `createOrder` (`WALI-260614-8921`) (A12).
- `docs/design/README.md` perlu menyebut `03-pembayaran-hp.html` dan `03-pembayaran-desktop.html` saat merge (A13).
- Berkas bersama yang diubah: `src/features/orders/index.ts`, `src/features/orders/order-store.ts`, `tests/e2e/aksesibilitas.spec.ts`, `CHANGELOG.md`.
