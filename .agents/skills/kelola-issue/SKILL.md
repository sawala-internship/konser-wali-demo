---
name: kelola-issue
description: Memecah PRD menjadi issue GitHub, atau merapikan issue yang belum jelas. Pakai saat diminta membuat, mengusulkan, atau memperbaiki issue. Selalu menampilkan usulan dulu dan menunggu persetujuan.
---

# Kelola issue

Satu issue untuk satu pekerjaan yang bisa diperiksa sendiri. Manusia memutuskan sebelum ada yang ditulis ke GitHub.

## 1. Baca

1. Bagian terkait di `docs/PRD.md`.
2. Issue yang sudah ada: `gh issue list --state all`. Jangan membuat yang sama.

## 2. Susun

Pakai empat bagian ini, seperti issue yang sudah ada:

- **Masalah**: kenapa ini dikerjakan, dari sisi pengguna.
- **Bahan**: bagian PRD, layar desain, dan data yang dipakai.
- **Batasan**: apa yang tidak boleh disentuh.
- **Selesai jika**: daftar centang. Setiap baris bisa diperiksa dengan jawaban ya atau tidak.

Kalau PRD tidak menjawab sesuatu, tulis sebagai pertanyaan. Jangan mengarang aturannya.

## 3. Tampilkan, lalu berhenti

Tampilkan usulannya di percakapan, lalu tanya: "Dibuat di GitHub, diubah, atau dibatalkan?" Tunggu jawabannya.

## 4. Simpan

Hanya setelah disetujui: `gh issue create`, atau `gh issue edit <nomor>` untuk yang sudah ada. Laporkan nomornya. Jangan menutup atau menghapus issue kalau tidak diminta.
