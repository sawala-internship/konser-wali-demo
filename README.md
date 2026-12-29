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

## Testing a 1 minute hold locally

Tickets are normally held for 15 minutes, including on the deployed site. To try the expired state quickly, run:

```bash
pnpm db:migrate      # once, to prepare the local database
pnpm build
pnpm start:hold-1m   # new orders are held for 1 minute, payment deadline included
```

Open http://127.0.0.1:3000. The option applies only through a loopback address (`127.0.0.1` or `localhost`). From any other address, such as a phone on the same network, or with any other command, the hold stays 15 minutes. Never put `LOCAL_HOLD_ONE_MINUTE` in `wrangler.jsonc` or in the Cloudflare dashboard.

## Releasing

The app is released as a single Cloudflare Worker. Try it locally first:

```bash
pnpm build:vinext      # build the Worker
pnpm start:vinext      # run it locally
pnpm test:e2e:worker   # browser tests against the Worker
```

For automatic releases, open the `konser-wali-demo` Worker in the Cloudflare dashboard, then Settings, Builds, and connect this repository.

| Setting        | Value                 |
| -------------- | --------------------- |
| Branch         | `main`                |
| Build command  | `pnpm build:vinext`   |
| Deploy command | `npx wrangler deploy` |

After that, every merge to `main` is released to https://konser-wali-demo.sawala-cloud-dev.workers.dev. The Worker name must stay `konser-wali-demo`, because its address and QR code follow that name.
