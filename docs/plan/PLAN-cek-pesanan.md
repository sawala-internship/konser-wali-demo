# Rencana: Halaman Cek Pesanan (`/cek-pesanan`)

Status: `DRAF`. Issue: belum ada (perlu dibuat via `/kelola-issue` sebelum pengerjaan)

## Tujuan

Pembeli yang menutup halaman di tengah pembayaran atau ingin melihat kembali status tiketnya bisa memeriksa pesanan tanpa perlu bikin akun, lalu melanjutkan pembayaran (`/pembayaran`) atau membuka e-ticket (`/berhasil`).

## Sumber

- PRD: bagian "Sitemap", "User flow" (menu Cek Pesanan untuk kembali ke pembayaran/e-ticket), "Aturan pesanan", dan "Style guide dan tone" di `docs/PRD.md`
- Desain: **Belum ada di Stitch**. Rencana membuat layar Mobile (`390 px`) dan Desktop (`1280 px`) memakai `mcp_stitch` `generate_screen_from_text`:
  - `projectId`: `17156751329025370758` (`Remix of PRD Design Implementation`)
  - `designSystem`: `assets/canvas_node_node_8462349729380583570` (`Konser Wali — Design System`)
  - Setelah disetujui & digenerate, screenshot cadangan disimpan di `docs/design/05-cek-pesanan-hp.png` dan `docs/design/05-cek-pesanan-desktop.png` serta dicatat di `docs/design/README.md`.
- Kontrak & Data: `docs/API.md` (perlu kesepakatan kontrak lookup pesanan jika memakai backend), `useOrder`, `readOrder`, `getOrderSummary`, `HOLD_MINUTES` dari `@/features/orders`, dan `getConcert` dari `@/features/concerts`, plus `formatDate`, `formatRupiah`, `formatCountdown` dari `@/lib/format`.

## Komponen

| Elemen di desain                                             | Komponen                                                                          | Asal                                                   |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Form cari pesanan (kode pesanan & email/verifikasi)          | `Field`, `FieldLabel`, `FieldDescription`, `FieldError`, `Input`                  | Sudah ada (`src/components/ui/field.tsx`, `input.tsx`) |
| Tombol `"Cek Pesanan"`, `"Lanjut Bayar"`, `"Lihat E-Ticket"` | `Button`                                                                          | Sudah ada (`src/components/ui/button.tsx`)             |
| Kartu form & kartu hasil/status pesanan                      | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | Sudah ada (`src/components/ui/card.tsx`)               |
| Status pesanan (`Menunggu bayar`, `Lunas`, `Kedaluwarsa`)    | `Badge` (varian `brand`, `success`, `outline`)                                    | Sudah ada (`src/components/ui/badge.tsx`)              |
| Pesan pesanan tidak ditemukan / gagal cek                    | `Alert`, `AlertTitle`, `AlertDescription`                                         | Sudah ada (`src/components/ui/alert.tsx`)              |
| Pemisah ringkasan biaya                                      | `Separator`                                                                       | Sudah ada (`src/components/ui/separator.tsx`)          |
| Placeholder saat memeriksa pesanan                           | `Skeleton`                                                                        | Sudah ada (`src/components/ui/skeleton.tsx`)           |
| Navbar & Footer pendukung                                    | Komponen navigasi bersama (atau berbagi dari landing)                             | Buat sendiri / pakai ulang dari landing                |
| Fitur utama cek pesanan (`OrderLookup`)                      | `OrderLookup`                                                                     | Buat sendiri (React Hook Form + Zod + state)           |

## File

| File                                                                         | Baru atau diubah                        | Isinya                                                         |
| ---------------------------------------------------------------------------- | --------------------------------------- | -------------------------------------------------------------- |
| `docs/design/05-cek-pesanan-hp.png` & `-desktop.png`                         | Baru                                    | Cadangan screenshot dari Stitch setelah generate               |
| `docs/design/README.md`                                                      | Diubah                                  | Menambahkan baris layar Cek Pesanan (`/cek-pesanan`)           |
| `docs/API.md`                                                                | Diubah (jika backend lookup disepakati) | Kontrak `GET /api/orders/:id` atau `POST /api/orders/lookup`   |
| `src/features/orders/lookup.schema.ts`                                       | Baru                                    | Validasi Zod form Cek Pesanan                                  |
| `src/features/orders/components/order-lookup.tsx`                            | Baru (`use client`)                     | Form cek pesanan, kartu status aktif di sesi, dan hasil lookup |
| `src/features/orders/index.ts`                                               | Diubah                                  | Mengekspor `OrderLookup`                                       |
| `src/app/cek-pesanan/page.tsx`                                               | Baru                                    | Halaman `/cek-pesanan`                                         |
| `src/features/concerts/components/landing-navbar.tsx` & `landing-footer.tsx` | Diubah                                  | Mengaktifkan tautan `<Link href="/cek-pesanan">`               |
| `tests/e2e/accessibility.spec.ts`                                            | Diubah                                  | Menambahkan `/cek-pesanan` ke daftar uji `pnpm a11y`           |

## Kondisi

- **Memuat**: Saat pencarian dikirim, tombol `"Cek Pesanan"` masuk state loading/disabled dan tampil `Skeleton` hasil.
- **Kosong**: Jika belum pernah pesan di sesi ini dan belum mengisi form, tampil form pencarian dengan petunjuk format kode pesanan (contoh `WALI-260614-1234`). Jika di `sessionStorage` sudah ada pesanan aktif pada tab ini, tampilkan ringkasan cepat pesanan tersebut agar bisa langsung dilanjutkan.
- **Gagal**: Jika kode pesanan tidak ditemukan atau validasi salah, tampil `Alert` / pesan error dengan nada membantu (_"Pesanan nggak ketemu. Cek lagi kode pesananmu, ya."_) dan tombol reset/coba lagi.
- **Nonaktif**: Tombol submit nonaktif saat proses cek berjalan untuk mencegah submit berulang.
- **Berhasil**:
  - Status `Menunggu bayar` (belum lewat 15 menit): tampil hitung mundur (`Geist Mono`), rincian konser, dan tombol `"Lanjut Bayar"` ke `/pembayaran`.
  - Status `Lunas`: tampil badge `success` (`Lunas`), detail konser, dan tombol `"Lihat E-Ticket"` ke `/berhasil`.
  - Status `Kedaluwarsa`: tampil penjelasan stok sudah dikembalikan dan tombol `"Pilih Tiket Lagi"` ke `/konser/<slug>`.

## Janggal dan pertanyaan

1. **Verifikasi pencarian pesanan belum dirinci di PRD**:
   - **Pertanyaan**: Pencarian di `/cek-pesanan` cukup memakai **Nomor Pesanan** saja, atau **Nomor Pesanan + Email** (untuk mencegah orang menebak kode pesanan orang lain)?
2. **Sumber data sebelum ada backend**:
   - Saat ini `src/features/orders/order-store.ts` hanya menyimpan 1 pesanan aktif di `sessionStorage` (`konser-wali-demo:order:v1`) dan `docs/API.md` baru mendefinisikan `POST /api/orders`.
   - **Pertanyaan**: Untuk tahap frontend demo ini, apakah `/cek-pesanan` membaca pesanan di `sessionStorage` + daftar contoh pesanan mock (misal 1 lunas, 1 kedaluwarsa), dan apakah perlu menambah kontrak endpoint cek pesanan di `docs/API.md`?
3. **Pembuatan desain di Stitch & Issue GitHub**:
   - Desain belum ada di Stitch. Perlu persetujuan untuk memanggil `stitch/generate_screen_from_text` (Mobile & Desktop) dengan `designSystem: "assets/canvas_node_node_8462349729380583570"`, serta membuat issue baru lewat `/kelola-issue`.

## Langkah

1. Menunggu persetujuan pertanyaan di atas dan izin generate desain Stitch + pembuatan issue GitHub.
2. Membuat issue GitHub lewat `/kelola-issue` (menunggu konfirmasi manusia).
3. Generate layar Mobile & Desktop `Cek Pesanan` di Stitch (`projectId: 17156751329025370758`), review hasil desain, lalu simpan gambar cadangan ke `docs/design/`.
4. Jika disepakati, perbarui kontrak `docs/API.md` + `src/features/orders/api-contract.ts` beserta unit test-nya.
5. Bangun `OrderLookup` dan halaman `src/app/cek-pesanan/page.tsx` mulai dari `390 px` hingga `1280 px`, lalu hubungkan tautan dari landing.
6. Verifikasi browser (`360 px`, `390 px`, `1280 px`), keyboard, `pnpm check`, `pnpm build`, dan `pnpm a11y`.

## Selesai jika

- [ ] Desain Mobile & Desktop tersedia di Stitch dan tercatat di `docs/design/README.md`
- [ ] Pembeli bisa mencari pesanan berdasarkan aturan validasi yang disepakati dan melihat pesan jelas saat tidak ditemukan
- [ ] Pesanan aktif di sesi dapat dilanjutkan ke `/pembayaran` (menunggu) atau `/berhasil` (lunas)
- [ ] Pesanan kedaluwarsa menampilkan arah yang jelas ke `/konser/<kota>`
- [ ] Tidak ada scroll ke samping di `360 px`, seluruh kontrol punya label & bisa dipakai keyboard
- [ ] `pnpm check`, `pnpm build`, dan `pnpm a11y` lolos
