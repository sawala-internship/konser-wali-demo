# Rencana: Halaman Syarat & Ketentuan (`/syarat-ketentuan`)

Status: `DRAF`. Issue: belum ada (perlu dibuat via `/kelola-issue` sebelum pengerjaan)

## Tujuan

Pengunjung dan calon pembeli bisa membaca seluruh aturan acara dan pembelian tiket konser Wali (aturan usia, barang terlarang, kebijakan refund, batas maksimal tiket, dan aturan e-ticket) di satu halaman yang jelas sebelum atau saat membeli tiket.

## Sumber

- PRD: bagian "Sitemap", "2. Detail Event" (syarat), "Aturan pesanan", dan "Style guide dan tone" di `docs/PRD.md`
- Desain: **Belum ada di Stitch**. Rencana membuat layar Mobile (`390 px`) dan Desktop (`1280 px`) memakai `mcp_stitch` `generate_screen_from_text`:
  - `projectId`: `17156751329025370758` (`Remix of PRD Design Implementation`)
  - `designSystem`: `assets/canvas_node_node_8462349729380583570` (`Konser Wali — Design System`)
  - Setelah disetujui & digenerate, screenshot cadangan disimpan di `docs/design/06-syarat-ketentuan-hp.png` dan `docs/design/06-syarat-ketentuan-desktop.png` serta dicatat di `docs/design/README.md`.
- Data: `terms` dari `@/features/concerts` (`src/features/concerts/data/faqs.ts`), `MAX_TICKETS` dan `HOLD_MINUTES` dari `@/features/orders` (atau diekspor lewat data syarat konser bila diperlukan).

## Komponen

| Elemen di desain                                     | Komponen                                                             | Asal                                                   |
| ---------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------ |
| Kartu bagian aturan / pasal syarat & ketentuan       | `Card`, `CardHeader`, `CardTitle`, `CardContent`                     | Sudah ada (`src/components/ui/card.tsx`)               |
| Daftar tanya-jawab / rincian aturan yang bisa dibuka | `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent` | Sudah ada (`src/components/ui/accordion.tsx`)          |
| Catatan poin yang masih menunggu keputusan panitia   | `Alert`, `AlertTitle`, `AlertDescription` atau `Badge`               | Sudah ada (`src/components/ui/alert.tsx`, `badge.tsx`) |
| Tombol `"Lihat Jadwal Konser"` / `"Kembali"`         | `Button`                                                             | Sudah ada (`src/components/ui/button.tsx`)             |
| Komponen halaman syarat & ketentuan (`TermsContent`) | `TermsContent`                                                       | Buat sendiri (susunan konten dari data)                |

## File

| File                                                      | Baru atau diubah | Isinya                                                                                               |
| --------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------- |
| `docs/design/06-syarat-ketentuan-hp.png` & `-desktop.png` | Baru             | Cadangan screenshot dari Stitch setelah generate                                                     |
| `docs/design/README.md`                                   | Diubah           | Menambahkan baris layar Syarat & Ketentuan (`/syarat-ketentuan`)                                     |
| `src/features/concerts/data/faqs.ts` (atau `policies.ts`) | Diubah / Baru    | Menambah poin aturan pesanan dari PRD (`MAX_TICKETS`, `HOLD_MINUTES`, 1 QR = 1 masuk) bila disetujui |
| `src/features/concerts/components/terms-content.tsx`      | Baru             | Tampilan daftar syarat & ketentuan berbasis Server Component                                         |
| `src/features/concerts/index.ts`                          | Diubah           | Mengekspor `TermsContent`                                                                            |
| `src/app/syarat-ketentuan/page.tsx`                       | Baru             | Halaman `/syarat-ketentuan`                                                                          |
| `src/features/concerts/components/landing-footer.tsx`     | Diubah           | Mengaktifkan tautan `<Link href="/syarat-ketentuan">`                                                |
| `tests/e2e/accessibility.spec.ts`                         | Diubah           | Menambahkan `/syarat-ketentuan` ke daftar uji `pnpm a11y`                                            |

## Kondisi

- **Memuat**: Tidak berlaku (Server Component membaca data statis).
- **Kosong**: Jika daftar `terms` kosong, tampilkan pesan singkat bahwa rincian syarat & ketentuan belum tersedia.
- **Gagal**: Ditangani `src/app/error.tsx`.
- **Nonaktif**: Tidak ada interaksi yang bisa nonaktif.
- **Berhasil**: Seluruh poin syarat & ketentuan tampil terstruktur dengan kontras >= 4,5:1, mudah dibaca di `360 px` maupun `1280 px`, dan memiliki tautan kembali ke `/` (jadwal konser).

## Janggal dan pertanyaan

1. **Poin di `terms` masih berstatus menunggu keputusan panitia**:
   - Di `src/features/concerts/data/faqs.ts`, item `barang-terlarang` dan `kebijakan-refund` masih bertuliskan _"masih menunggu keputusan panitia"_. Sesuai aturan repo, agent tidak boleh mengarang aturan hukum/event.
   - **Pertanyaan**: Apakah halaman v1 menampilkan status _"menunggu keputusan panitia"_ apa adanya sambil menggabungkan aturan yang sudah pasti di PRD (maksimal `4` tiket/transaksi, tahan stok `15` menit, `1` QR untuk `1` kali masuk, persetujuan orang tua untuk usia `< 18` tahun), atau panitia sudah punya teks lengkapnya?
2. **Aksesibilitas tautan di Payment Page**:
   - Di halaman Pembayaran (`docs/PRD.md`), ada checkbox _"Setuju S&K dan privasi"_. Setelah `/syarat-ketentuan` dibuat, checkbox tersebut nantinya bisa menautkan langsung ke halaman ini (dikerjakan di lingkup issue pembayaran atau terpisah).
3. **Pembuatan desain di Stitch & Issue GitHub**:
   - Desain belum ada di Stitch. Perlu persetujuan untuk memanggil `stitch/generate_screen_from_text` (Mobile & Desktop) dengan `designSystem: "assets/canvas_node_node_8462349729380583570"`, serta membuat issue baru lewat `/kelola-issue`.

## Langkah

1. Menunggu persetujuan pertanyaan di atas dan izin generate desain Stitch + pembuatan issue GitHub.
2. Membuat issue GitHub lewat `/kelola-issue`.
3. Generate layar Mobile & Desktop `Syarat & Ketentuan` di Stitch (`projectId: 17156751329025370758`), review desain, dan simpan cadangan gambar ke `docs/design/`.
4. Susun `TermsContent` dan `src/app/syarat-ketentuan/page.tsx` dari data `@/features/concerts`, lalu aktifkan tautan di footer landing.
5. Cek di browser (`360 px`, `390 px`, `1280 px`), navigasi keyboard, lalu jalankan `pnpm check`, `pnpm build`, dan `pnpm a11y`.

## Selesai jika

- [ ] Desain Mobile & Desktop tersedia di Stitch dan tercatat di `docs/design/README.md`
- [ ] Semua poin `terms` dan aturan pesanan PRD tampil tanpa teks/angka karangan
- [ ] Tidak ada scroll ke samping di `360 px` dan tata letak sesuai desain di `1280 px`
- [ ] Tautan `"Syarat & Ketentuan"` di footer mengarah ke `/syarat-ketentuan`
- [ ] `pnpm check`, `pnpm build`, dan `pnpm a11y` lolos
