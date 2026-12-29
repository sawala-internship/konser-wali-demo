# Changelog

Terbaru di atas. Setiap baris menyebut apa yang berubah dan alasannya.

## Belum dirilis

- Jawaban bayar yang terlambat untuk pesanan lama tidak lagi menimpa pesanan yang lebih baru atau memindahkan halaman ke "Berhasil".
- Pembayaran simulasi dicatat di server dan ditolak kalau lewat batas waktu. Batas itu datang dari server, jadi muat ulang halaman tidak mengulang hitung mundur.
- `pnpm start:hold-1m` menahan tiket 1 menit untuk uji cepat di laptop. Situs yang dirilis tetap 15 menit.
- Pesanan dibuat di server: `POST /api/orders` menghitung total, mengurangi stok di D1, dan menahan tiket 15 menit. "Lanjut Bayar" memakainya, dan menampilkan pesan kalau tiketnya habis.
- `pnpm dev`, `pnpm build`, dan `pnpm start` sekarang menjalankan Worker, karena database hanya bisa dibuka dari sana. Siapkan database lokal dengan `pnpm db:migrate`.
- Rilis ke Cloudflare sebagai satu Worker lewat vinext, karena halaman pembayaran dan API dijalankan di server.
- CI di setiap pull request: `pnpm check`, merakit Worker, lalu tes browser terhadap Worker itu, supaya yang diuji sama dengan yang dirilis.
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
