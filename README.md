# Konser Wali Demo

Studi kasus slicing untuk Guru Magang IFSU 2026: empat halaman tiket konser, dari desain sampai kode. Ini latihan. Bukan situs resmi Wali, dan tidak ada pembayaran sungguhan.

## Menjalankan

Butuh Node.js 24 (atau 22.16 ke atas) dan pnpm 12.3.4.

```bash
pnpm install
pnpm dev
```

Buka http://localhost:3000.

## Halaman

| Issue | Halaman      | Alamat            |
| ----- | ------------ | ----------------- |
| #1    | Landing      | `/`               |
| #2    | Detail event | `/konser/jakarta` |
| #3    | Pembayaran   | `/pembayaran`     |
| #4    | Berhasil     | `/berhasil`       |

Di branch `main`, keempat halaman sengaja masih kosong. Branch `contoh-hasil` berisi versi yang sudah jadi.

## Bahan untuk AI

- [AGENTS.md](AGENTS.md): aturan yang dibaca manusia dan agent.
- [docs/PRD.md](docs/PRD.md): kebutuhan produk.
- [docs/design](docs/design/README.md): desain.
- [.agents/skills](.agents/skills): cara kerja langkah demi langkah.

Contoh prompt pertama:

```text
Pakai skill slicing-desain untuk issue #1, halaman landing.
Berhenti setelah rencana selesai. Jangan ubah kode dulu.
```

## Cek

```bash
pnpm check   # format, lint, tipe, dan tes
pnpm build
```
