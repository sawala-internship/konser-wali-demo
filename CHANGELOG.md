# Changelog

Terbaru di atas. Setiap baris menyebut apa yang berubah dan alasannya.

## Belum dirilis

- The landing page lists the six setlist songs, each with a YouTube search link, so buyers know what will be played.
- D1 databases for production and branch previews are set in `wrangler.jsonc`, so Workers Builds can create previews without touching production data.
- Denah zona panggung di halaman detail event, mengikuti desain, supaya pembeli tahu posisi area sebelum memilih tiket.
- Browser specs and test names for the order flow are in English, so reviewers can read them. `pnpm a11y` runs the renamed specs.
- Pressing "Lanjut Bayar" again after the tab failed to save an order no longer creates a second ticket hold.
- A late payment reply for an old order no longer overwrites a newer order or moves the page to "Berhasil".
- Simulated payments are recorded on the server and rejected after the deadline. The deadline comes from the server, so reloading the page does not restart the countdown.
- `pnpm start:hold-1m` holds tickets for 1 minute for quick local testing. The deployed site stays at 15 minutes.
- Orders are created on the server: `POST /api/orders` computes the total, reduces stock in D1, and holds tickets for 15 minutes. "Lanjut Bayar" uses it and shows a message when tickets are sold out.
- `pnpm dev`, `pnpm build`, and `pnpm start` now run the Worker, because the database can only be reached from it. Prepare the local database with `pnpm db:migrate`.
- Released to Cloudflare as a single Worker through vinext, because the payment pages and the API run on the server.
- CI on every pull request runs `pnpm check`, builds the Worker, then runs browser tests against it, so what is tested matches what is released.
- Halaman berhasil (`/berhasil`) dengan e-ticket ber-QR unik per tiket, cetak ke PDF, file kalender, dan bagikan ke WhatsApp tanpa QR atau kode tiket. Kondisi tanpa pesanan, menunggu bayar, waktu habis, dan gagal tidak menampilkan tiket (issue #4).
- Halaman pembayaran (`/pembayaran`) dengan form pembeli, persetujuan orang tua, cara bayar, ringkasan, hitung mundur 15 menit, serta kondisi menunggu, gagal, waktu habis, dan tanpa pesanan, plus fixture pesanan dummy untuk tes (issue #3).
- Halaman detail event (`/konser/[slug]`): info kota, pilihan tiket maksimal 4 dengan pesan batas, kategori sold out, ringkasan "Total sementara", dan "Lanjut Bayar" yang membuat pesanan lalu membuka `/pembayaran`. Kota yang tidak dikenal menjadi 404 (issue #2).
- Halaman landing (`/`) dengan navbar, hero, jadwal konser 3 kota, highlight acara, FAQ akordeon, dan footer sesuai desain Stitch dan PRD (issue #1).
- Kontrak API "buat pesanan" beserta tesnya, supaya frontend dan backend bisa mulai bersamaan.
- Skill `kelola-issue` dan template prompt slicing, supaya issue dan permintaan ke agent bentuknya seragam.
- Perintah `pnpm a11y` untuk cek aksesibilitas otomatis tanpa perlu memasang Chrome.
- PRD: kondisi menunggu, gagal, waktu habis, tanpa pesanan, dan persetujuan orang tua di halaman pembayaran, karena belum ada di desain.
- Fondasi projek: token warna dari PRD, data konser contoh, aturan tiket, validasi pembeli, dan simulasi pembayaran.
- Aturan kerja di `AGENTS.md` dan skill `slicing-desain`, supaya agent membuat rencana dulu sebelum menulis kode.
