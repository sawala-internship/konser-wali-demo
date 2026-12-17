# PRD Platform Registrasi Konser Wali

Dec 17, 2026 · @Rangga

## Ringkasan

Platform web mobile-first untuk daftar dan beli tiket konser Wali: pilih konser, bayar, lalu terima e-ticket. Targetnya, pembeli selesai dalam kurang dari 3 menit tanpa perlu bikin akun.

### Masalah yang diselesaikan

- Fans butuh satu tempat resmi untuk lihat info konser dan beli tiket.
- Pendaftaran manual lewat chat atau form rawan antre, salah data, dan bukti transfer palsu.
- Panitia butuh data peserta dan status pembayaran yang rapi.

### Target audiens

| Segmen                   | Kebiasaan (asumsi)                                          | Kebutuhan utama                                  |
| ------------------------ | ----------------------------------------------------------- | ------------------------------------------------ |
| Remaja, 13–17 tahun      | Akses lewat HP, bayar pakai e-wallet atau dibantu orang tua | Info jelas, langkah pendek, aturan usia          |
| Dewasa muda, 18–30 tahun | Nonton bareng teman, terbiasa QRIS                          | Beli beberapa tiket sekaligus, gampang dibagikan |
| Dewasa, 31 tahun ke atas | Fans lama, kadang ajak keluarga                             | Teks mudah dibaca, bantuan yang gampang dicari   |

### Scope rilis pertama

| Masuk                                                   | Belum masuk                                        |
| ------------------------------------------------------- | -------------------------------------------------- |
| Landing Page, Detail Event, Payment Page, Success Page  | Akun dan login pembeli                             |
| Guest checkout, maksimal 4 tiket per transaksi          | Pilih nomor kursi                                  |
| QRIS, virtual account, e-wallet lewat payment gateway   | Resale atau transfer tiket                         |
| E-ticket ber-QR lewat email dan halaman sukses          | Aplikasi mobile dan merchandise                    |
| Data event diisi panitia lewat admin sederhana atau CMS | Dashboard analitik lengkap, aplikasi scan di venue |

## Sitemap

_Diagram: Empat halaman utama berurutan, ditambah halaman pendukung (sitemap platform tiket konser Wali)_

Kotak berwarna adalah alur beli utama. Cek Pesanan, info, dan legal adalah halaman pendukung yang diakses dari header atau footer.

## User flow

_Diagram: Alur beli tiket, termasuk tiket habis, gagal bayar, dan waktu habis (user flow pembelian tiket)_

Pembeli yang menutup halaman di tengah pembayaran bisa kembali lewat link di email atau menu Cek Pesanan. Status bayar diperbarui otomatis dari payment gateway, tanpa upload bukti transfer.

## Spesifikasi halaman

Semua copy di bawah adalah draf dengan sapaan “kamu”. Teks dalam \[kurung\] diisi panitia.

### 1. Landing Page

Tujuan: bikin pengunjung langsung tahu konsernya dan klik beli.

| Bagian         | Isi                                                 | Copy                                                                                                |
| -------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Navbar         | Logo, Jadwal, FAQ, Cek Pesanan, tombol beli         | “Beli Tiket”                                                                                        |
| Hero           | Foto resmi Wali, judul, subjudul, CTA               | “Nyanyi bareng Wali, yuk!” / “Ajak teman, siapin suara. Tiketnya tinggal klik.” / “Amankan Tiketku” |
| Jadwal konser  | Kartu per kota: tanggal, venue, harga mulai, status | “Wali mampir ke mana aja?” Badge: “Masih ada”, “Hampir habis”, “Sold out”                           |
| Tentang konser | Highlight, lagu andalan, lineup                     | “Dari Cari Jodoh sampai Baik Baik Sayang, siap karaoke massal?”                                     |
| FAQ            | Usia, pembayaran, e-ticket, refund                  | “Masih penasaran?”                                                                                  |
| Footer         | Penyelenggara, kontak, S&K, privasi                 | “Ada kendala? Chat kami aja.”                                                                       |

Kriteria diterima:

- CTA terlihat tanpa scroll di layar lebar 360 px.
- Status tiap kartu mengikuti stok terkini.

### 2. Detail Event

Tujuan: jawab semua pertanyaan sebelum bayar, lalu pilih tiket.

- Info: poster, tanggal, open gate, jam mulai, venue, peta.
- Tiket: kategori, harga, benefit, sisa status, tombol tambah dan kurang (maksimal 4).
- Syarat: aturan usia, barang terlarang, kebijakan refund.
- Bar bawah menempel: total harga dan tombol lanjut.

| Momen               | Copy                                                   |
| ------------------- | ------------------------------------------------------ |
| Judul pilihan tiket | “Mau nonton dari mana?”                                |
| Tombol              | “Lanjut Bayar”                                         |
| Belum pilih tiket   | “Pilih tiketnya dulu, ya.”                             |
| Lewat batas         | “Maksimal 4 tiket per orang, biar yang lain kebagian.” |
| Sold out            | “Yah, kategori ini udah ludes. Cek yang lain, yuk!”    |

Kriteria diterima: tombol lanjut aktif hanya jika jumlah tiket minimal 1 dan stok tersedia.

### 3. Payment Page

Tujuan: isi data dan bayar tanpa ragu. Stok dikunci selama 15 menit.

| Field                  | Wajib                  | Validasi                         |
| ---------------------- | ---------------------- | -------------------------------- |
| Nama lengkap           | Ya                     | Minimal 3 karakter               |
| Email                  | Ya                     | Format email, tujuan e-ticket    |
| Nomor WhatsApp         | Ya                     | Diawali 08 atau +62              |
| Tanggal lahir          | Ya                     | Untuk cek batas usia             |
| Persetujuan orang tua  | Jika di bawah 18 tahun | Centang dan isi kontak orang tua |
| Setuju S&K dan privasi | Ya                     | Centang                          |

Isi halaman: ringkasan pesanan, rincian biaya (tiket, biaya layanan, total), hitung mundur, dan pilihan QRIS, virtual account, atau e-wallet.

| Momen         | Copy                                                              |
| ------------- | ----------------------------------------------------------------- |
| Header        | “Dikit lagi, nih!”                                                |
| Hitung mundur | “Tiketmu kami tahan \[mm:ss\] lagi.”                              |
| Tombol        | “Bayar Sekarang”                                                  |
| Email salah   | “Emailnya kayaknya ada yang typo, cek lagi ya.”                   |
| Menunggu      | “Lagi nunggu pembayaranmu. Halaman ini update sendiri, kok.”      |
| Gagal         | “Pembayarannya belum berhasil. Coba lagi atau ganti metode, yuk.” |
| Waktu habis   | “Waktunya habis. Pilih tiket lagi, ya.”                           |

#### Kondisi selain form

Kondisi ini belum digambar di Stitch. Semuanya memakai kartu yang sama dengan kartu Data pembeli: latar Card, garis tepi Border, radius 16 px, padding 24 px. Isinya berurutan: ikon, judul, penjelasan, lalu tombol.

| Kondisi                   | Ikon dan warna        | Judul                           | Penjelasan                                      | Tombol                                |
| ------------------------- | --------------------- | ------------------------------- | ----------------------------------------------- | ------------------------------------- |
| Menunggu                  | Jam, teks sekunder    | “Lagi nunggu pembayaranmu.”     | “Halaman ini update sendiri, kok.”              | Tidak ada, tombol bayar dinonaktifkan |
| Gagal                     | Tanda seru, `#ff8a8a` | “Pembayarannya belum berhasil.” | “Coba lagi atau ganti metode, yuk.”             | “Coba Lagi” dan “Ganti Metode”        |
| Waktu habis               | Stopwatch, `#ff8a8a`  | “Waktunya habis.”               | “Pilih tiket lagi, ya.”                         | “Pilih Tiket Lagi”, ke Detail Event   |
| Tidak ada pesanan         | Tiket, teks sekunder  | “Belum ada pesanan.”            | “Pilih kota dan tiketmu dulu, ya.”              | “Lihat Jadwal”, ke Landing Page       |
| Pembeli di bawah 18 tahun | Tanpa ikon            | “Persetujuan orang tua”         | “Kamu di bawah 18 tahun, jadi perlu izin dulu.” | Centang izin dan nomor WhatsApp       |

- Kartu menunggu dan gagal tampil di atas form. Data yang sudah diisi tidak hilang.
- Kartu waktu habis dan tidak ada pesanan menggantikan form.
- Kartu persetujuan orang tua muncul di bawah Data pembeli setelah tanggal lahir diisi, dan hilang kalau umurnya 18 tahun ke atas.

Kriteria diterima:

- Total yang tampil sama dengan total yang ditagih.
- Tombol bayar tidak bisa membuat tagihan ganda walau diklik berkali-kali.
- Kondisi menunggu, gagal, dan waktu habis memakai kartu yang sama dan diumumkan ke pembaca layar.

### 4. Success Page

Tujuan: yakinkan pembeli bahwa tiket sudah aman.

- Ikon centang, nomor pesanan, detail konser.
- Satu e-ticket ber-QR unik per tiket.
- Tombol unduh PDF, simpan ke kalender, dan bagikan ke WhatsApp (tanpa menyertakan QR).
- Panduan hari-H: open gate, bawa identitas, penukaran gelang jika ada.

| Momen         | Copy                                                       |
| ------------- | ---------------------------------------------------------- |
| Judul         | “Yeay, tiketmu aman!”                                      |
| Subjudul      | “E-ticket juga udah meluncur ke emailmu.”                  |
| Peringatan QR | “Jangan pamer QR di medsos, ya. Nanti dipakai orang lain.” |
| Tombol        | “Download E-Ticket”                                        |

## Aturan bisnis dan kebutuhan teknis

### Aturan pesanan

| Status         | Kapan                       | Akibat                                |
| -------------- | --------------------------- | ------------------------------------- |
| Menunggu bayar | Pesanan dibuat              | Stok dikunci 15 menit                 |
| Lunas          | Gateway mengirim konfirmasi | E-ticket terbit dan dikirim           |
| Gagal          | Gateway menolak             | Bisa coba lagi selama waktu masih ada |
| Kedaluwarsa    | Lewat 15 menit              | Stok dikembalikan                     |

- Pembayaran yang masuk setelah pesanan kedaluwarsa ditandai untuk refund atau penanganan manual.
- Setiap QR hanya berlaku untuk satu kali masuk.
- Harga dan stok dihitung di server, bukan di browser.

### Kebutuhan non-fungsional

- **Kecepatan:** konten utama tampil di bawah 2,5 detik di jaringan 4G.
- **Lonjakan:** tahan 5.000 pengunjung bersamaan saat war tiket (asumsi, sesuaikan kapasitas venue). Siapkan antrean virtual jika lebih.
- **Keamanan:** HTTPS, pembatasan percobaan, CAPTCHA saat trafik mencurigakan. Data kartu tidak disimpan.
- **Privasi:** kumpulkan data seperlunya. Persetujuan orang tua untuk pembeli anak perlu ditinjau tim legal terkait UU Pelindungan Data Pribadi.
- **Aksesibilitas:** kontras teks minimal 4,5:1, area sentuh minimal 44 px, bisa dipakai dengan keyboard.

## Style guide dan tone

Tampilannya gelap, bersih, dengan satu aksen coral, diadaptasi dari referensi gaya Raycast. Yang diambil hanya sistem visualnya, bukan logo, nama, atau artwork Raycast.

### Warna

| Peran         | Hex                       | Dipakai untuk                   |
| ------------- | ------------------------- | ------------------------------- |
| Canvas        | `#040506`                 | Latar semua halaman             |
| Card          | `#07080a`                 | Kartu konser, ringkasan pesanan |
| Input         | `#111214`                 | Field form                      |
| Border        | `#363739`                 | Garis tepi kartu dan navbar     |
| Teks utama    | `#ffffff`                 | Judul dan harga                 |
| Teks sekunder | `#9c9c9d`                 | Deskripsi dan label             |
| Tombol utama  | `#e6e6e6`, teks `#454647` | Semua CTA                       |
| Aksen         | `#ff6363`                 | Logo, hero, penanda brand       |

### Tipografi dan bentuk

| Elemen        | Aturan                                                |
| ------------- | ----------------------------------------------------- |
| Font          | Inter; GeistMono untuk kode pesanan dan hitung mundur |
| Hero          | 56 px desktop, 36 px mobile, berat 400                |
| Judul section | 32 px desktop, 24 px mobile                           |
| Isi           | 16 px                                                 |
| Radius        | Tombol dan input 8 px, kartu 16 px                    |
| Spasi         | Kelipatan 8 px, antar section 80–120 px, mobile 48 px |
| Elevasi       | Inset “keyboard key”, bukan drop shadow besar         |
| Lebar konten  | Maksimal 1200 px                                      |

Hero memakai foto resmi Wali (perlu izin) dengan glow coral dan biru sebagai pengganti artwork abstrak referensi.

### Penyesuaian dari referensi

- Abu `#6a6b6c` tidak dipakai untuk teks. Kontrasnya di latar gelap sekitar 3,8:1, di bawah standar 4,5:1.
- Referensi belum punya warna error. Usulan: `#ff8a8a` disertai ikon dan teks, agar tidak hanya mengandalkan warna.
- Status sukses memakai `#59d499` dengan ikon centang, walau referensi membatasinya untuk dekorasi.

### Tone copy

Santai seperti teman yang ajak nonton, tetapi tetap jelas soal uang dan aturan.

| Lakukan                                | Hindari                                     |
| -------------------------------------- | ------------------------------------------- |
| Sapa dengan “kamu”                     | “Anda” atau “lo/gue”                        |
| Kalimat pendek: “Pilih tiketmu”        | “Silakan melakukan pemilihan tiket”         |
| Sebut solusi saat error                | Menyalahkan pengguna atau kode error mentah |
| Bahasa lugas di harga, refund, dan S&K | Bercanda soal pembayaran gagal atau hangus  |

## Metrik keberhasilan

Angka berikut target awal usulan, belum berdasarkan data historis.

| Metrik                                        | Target           |
| --------------------------------------------- | ---------------- |
| Konversi Detail Event ke pembayaran berhasil  | 25% atau lebih   |
| Pesanan yang lanjut sampai lunas              | 75% atau lebih   |
| Median waktu checkout                         | Di bawah 3 menit |
| E-ticket terkirim dalam 1 menit setelah lunas | 99%              |
| Tiket terjual melebihi stok                   | 0                |
