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
- [docs/API.md](docs/API.md): kontrak API.
- [docs/design](docs/design/README.md): desain.
- [.agents/skills](.agents/skills): cara kerja langkah demi langkah.

Contoh prompt pertama:

```text
/slicing-desain
Issue: #1
Batasan: hanya halaman /. Pakai komponen yang sudah ada.
Tulis rencananya dulu, lalu tunggu persetujuan saya.
```

Template untuk halaman lain ada di [docs/templates/PROMPT-SLICING.md](docs/templates/PROMPT-SLICING.md).

## Cek

```bash
pnpm check   # format, lint, tipe, dan tes
pnpm build
```

## Menguji waktu tahan 1 menit di laptop

Tiket normalnya ditahan 15 menit, termasuk di situs yang dirilis. Supaya kondisi waktu habis cepat bisa dicoba, jalankan:

```bash
pnpm db:migrate      # sekali, untuk menyiapkan database lokal
pnpm build
pnpm start:hold-1m   # pesanan baru ditahan 1 menit, termasuk batas bayarnya
```

Buka http://127.0.0.1:3000. Opsi ini hanya berlaku lewat alamat laptop (`127.0.0.1` atau `localhost`). Dari alamat lain, misalnya HP di jaringan yang sama, atau dengan perintah lain, waktunya tetap 15 menit. Jangan menaruh `LOCAL_HOLD_ONE_MINUTE` di `wrangler.jsonc` atau di dashboard Cloudflare.

## Merilis

Aplikasi ini dirilis sebagai satu Worker di Cloudflare. Coba dulu di laptop:

```bash
pnpm build:vinext      # rakit Worker
pnpm start:vinext      # jalankan di laptop
pnpm test:e2e:worker   # tes browser terhadap Worker
```

Untuk rilis otomatis, buka Worker `konser-wali-demo` di dashboard Cloudflare, lalu Settings, Builds, dan sambungkan repo ini.

| Setelan        | Isi                   |
| -------------- | --------------------- |
| Branch         | `main`                |
| Build command  | `pnpm build:vinext`   |
| Deploy command | `npx wrangler deploy` |

Setelah itu, setiap merge ke `main` dirilis ke https://konser-wali-demo.sawala-cloud-dev.workers.dev. Nama Worker harus tetap `konser-wali-demo`, karena alamat dan kode QR-nya mengikuti nama itu.
