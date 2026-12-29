import type { BuyerValues } from '../buyer.schema'

/**
 * Teks halaman pembayaran. Yang tidak ada di PRD hanya menamai hal yang ada
 * di PRD (label, judul, placeholder, petunjuk), sesuai keputusan A8 di
 * docs/plan/PLAN-pembayaran.md.
 */
export const paymentCopy = {
  header: {
    title: 'Dikit lagi, nih!',
    step: 'Langkah 2/2',
    backToTickets: 'Kembali ke pemilihan tiket',
    backToSchedule: 'Kembali ke jadwal konser',
  },
  countdown: {
    before: 'Tiketmu kami tahan',
    after: 'lagi.',
  },
  loading: 'Memuat pesananmu.',
  buyer: {
    title: 'Data pembeli',
    description:
      'Nggak perlu bikin akun. Isi data yang benar untuk pengiriman e-ticket.',
    name: {
      label: 'Nama lengkap',
      placeholder: 'Contoh: Rangga Pratama',
      hint: 'Minimal 3 karakter.',
    },
    email: {
      label: 'Email',
      placeholder: 'kamu@email.com',
      hint: 'E-ticket PDF ber-QR akan dikirim ke email ini.',
    },
    whatsapp: {
      label: 'Nomor WhatsApp',
      placeholder: '081234567890',
      hint: 'Diawali 08 atau +62.',
    },
    birthDate: {
      label: 'Tanggal lahir',
      hint: 'Digunakan untuk verifikasi batas usia penonton.',
    },
  },
  parent: {
    title: 'Persetujuan orang tua',
    description: 'Kamu di bawah 18 tahun, jadi perlu izin dulu.',
    consent: 'Orang tua/wali menyetujui keikutsertaan saya di konser ini.',
    contact: {
      label: 'Nomor WhatsApp orang tua / wali',
      placeholder: '0812xxxxxxxx',
    },
  },
  method: {
    title: 'Pilih cara bayar',
    options: [
      { value: 'qris', label: 'QRIS' },
      { value: 'virtual-account', label: 'Virtual Account' },
      { value: 'e-wallet', label: 'E-wallet' },
    ] satisfies { value: BuyerValues['paymentMethod']; label: string }[],
  },
  summary: {
    title: 'Ringkasan pesanan',
    serviceFee: 'Biaya layanan & gateway',
    total: 'Total bayar',
  },
  payBar: {
    total: 'Total tagihan',
  },
  terms:
    'Saya setuju dengan Syarat & Ketentuan serta Kebijakan Privasi acara ini.',
  payButton: 'Bayar Sekarang',
  status: {
    waiting: {
      title: 'Lagi nunggu pembayaranmu.',
      description: 'Halaman ini update sendiri, kok.',
    },
    failed: {
      title: 'Pembayarannya belum berhasil.',
      description: 'Coba lagi atau ganti metode, yuk.',
      retry: 'Coba Lagi',
      changeMethod: 'Ganti Metode',
    },
    expired: {
      title: 'Waktunya habis.',
      description: 'Pilih tiket lagi, ya.',
      action: 'Pilih Tiket Lagi',
    },
    empty: {
      title: 'Belum ada pesanan.',
      description: 'Pilih kota dan tiketmu dulu, ya.',
      action: 'Lihat Jadwal',
    },
  },
} as const
