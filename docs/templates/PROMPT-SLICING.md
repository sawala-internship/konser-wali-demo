# Prompt slicing

Salin, lalu ganti yang ada di dalam `<...>`. Satu percakapan untuk satu halaman.

```text
/slicing-desain
Issue: #<nomor>
Desain: <URL node layar dari Stitch>
Batasan: hanya halaman <alamat>. Pakai komponen yang sudah ada.
Tulis rencananya dulu, lalu tunggu persetujuan saya.
```

URL node disalin dari layar yang dipilih di Stitch. Kalau tidak ada, hapus baris `Desain`. Agent akan memakai gambar di `docs/design`.

## Setelah rencana dibaca

```text
Rencananya disetujui. Kerjakan per bagian.
```

## Meminta perbaikan

```text
Di <letaknya>, yang terlihat <keadaannya>. Harusnya <yang diharapkan>.
```
