# Aturan projek

Berlaku untuk manusia dan AI. Baca file ini, `docs/PRD.md`, dan issue yang sedang dikerjakan sebelum mengubah kode. Kalau dua sumber bertentangan, tanyakan. Jangan mengarang jawabannya.

## Urutan kerja

1. Baca issue dan kriteria selesainya.
2. Cari kode yang sudah ada dan pakai ulang.
3. Tulis rencana di `docs/plan/PLAN-<topik>.md`, lalu berhenti dan tunggu persetujuan.
4. Kerjakan per bagian. Jangan menyentuh hal di luar issue.
5. Jalankan `pnpm check` dan `pnpm build`, lalu buka halamannya di browser.
6. Perbarui rencana dan `CHANGELOG.md`.

## Komponen

shadcn/ui wajib dipakai kalau komponennya tersedia.

1. Cek `src/components/ui` dulu. Kalau ada, pakai beserta variannya.
2. Kalau belum ada tetapi shadcn/ui punya, tambahkan: `pnpm ui:add <nama>`.
3. Buat sendiri hanya kalau keduanya tidak ada, dan tulis alasannya di rencana.

Jangan menulis sendiri tombol, input, dialog, accordion, checkbox, radio, select, atau badge. `className` dipakai untuk tata letak, bukan untuk mengecat ulang komponen.

## Tampilan

Desain di Stitch dan `docs/design` menentukan tata letak. Ikuti dulu, baru usulkan perubahan.

- Warna, huruf, dan radius diambil dari token di `src/app/globals.css`. Tidak ada kode warna langsung di komponen.
- Coral (`brand`) hanya untuk penanda brand dan status, bukan untuk tombol utama.
- Tidak ada gradasi, efek kaca, atau animasi hiasan yang tidak ada di desain.
- Tidak semua hal perlu kartu atau ikon. Ikon dipakai kalau membantu orang mengenali sesuatu.
- Teks mengikuti PRD. Jangan menambah slogan, angka, atau testimoni karangan.
- Dibuat untuk layar 390 px dulu, lalu diperlebar. Tidak boleh ada scroll ke samping di 360 px.

## Kode

- TypeScript strict. Tanpa `any` dan tanpa mematikan aturan lint.
- File di `src/app` hanya menyusun halaman. Isinya ada di `src/features`.
- Fitur lain diimpor lewat `@/features/<nama>`, bukan file di dalamnya.
- Server Component adalah bawaan. `use client` hanya di bagian yang interaktif.
- Form memakai React Hook Form dan Zod.
- Data konser, harga, dan aturan pesanan sudah ada di `src/features`. Jangan menulis angka baru di halaman.
- Teks untuk pengguna berbahasa Indonesia dengan sapaan "kamu". Nama file dan variabel berbahasa Inggris.

## Kondisi dan aksesibilitas

- Tampilkan kondisi memuat, kosong, gagal, nonaktif, dan berhasil kalau bisa terjadi.
- Semua bisa dipakai dengan keyboard, dan fokusnya terlihat.
- Setiap isian punya label. Tombol yang hanya berisi ikon punya nama.
- Kontras teks minimal 4,5:1. Area sentuh minimal 44 px.
- Status ditulis dengan teks, tidak hanya dengan warna.
- Cek otomatisnya `pnpm a11y`. Jangan pakai `npx @axe-core/cli`, karena butuh Chrome terpasang. Alat ini tidak menangkap semuanya, jadi tetap coba dengan keyboard.

## Laporan akhir

Sebutkan apa yang berubah, hasil cek yang benar-benar dijalankan, dan apa yang belum. Jangan bilang lolos kalau belum dijalankan. Jangan commit, push, atau membuat pull request kalau tidak diminta.

## Peta

| Lokasi                  | Isi                                                                                                      |
| ----------------------- | -------------------------------------------------------------------------------------------------------- |
| `docs/PRD.md`           | Kebutuhan produk                                                                                         |
| `docs/API.md`           | Kontrak API antara frontend dan backend                                                                  |
| `docs/design/`          | Gambar desain dan cara membacanya                                                                        |
| `docs/plan/`            | Rencana setiap pekerjaan                                                                                 |
| `.agents/skills/`       | Cara kerja langkah demi langkah: `slicing-desain`, `kelola-issue`, `shadcn`, `accessibility-engineering` |
| `src/features/concerts` | Data konser, FAQ, dan syarat                                                                             |
| `src/features/orders`   | Aturan tiket, validasi pembeli, dan simulasi bayar                                                       |
