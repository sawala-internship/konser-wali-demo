import type { Faq } from '../types'

/** Pertanyaan dari desain. Jawaban diambil dari PRD; yang belum diputuskan disebut apa adanya. */
export const faqs: Faq[] = [
  {
    id: 'usia',
    question: 'Apakah penonton di bawah 18 tahun boleh masuk?',
    answer:
      'Boleh. Saat membayar, pembeli di bawah 18 tahun perlu persetujuan dan kontak orang tua.',
  },
  {
    id: 'pembayaran',
    question: 'Pembayarannya pakai apa dan apakah perlu upload bukti?',
    answer:
      'Bisa QRIS, virtual account, atau e-wallet. Status pembayaran diperbarui otomatis, jadi tidak perlu upload bukti.',
  },
  {
    id: 'e-ticket',
    question: 'Kapan e-ticket diterima setelah bayar?',
    answer:
      'Begitu pembayaran lunas, e-ticket tampil di halaman berhasil dan dikirim ke emailmu.',
  },
  {
    id: 'refund',
    question: 'Apakah tiket yang sudah dibeli bisa di-refund?',
    answer: 'Ketentuan refund masih menunggu keputusan panitia.',
  },
]

export const terms: Faq[] = [
  {
    id: 'aturan-usia',
    question: 'Aturan usia penonton',
    answer:
      'Pembeli di bawah 18 tahun perlu persetujuan dan kontak orang tua. Siapkan kartu identitas saat masuk.',
  },
  {
    id: 'barang-terlarang',
    question: 'Barang yang tidak boleh dibawa',
    answer: 'Daftar barang terlarang masih menunggu keputusan panitia.',
  },
  {
    id: 'kebijakan-refund',
    question: 'Kebijakan refund & penukaran',
    answer: 'Ketentuan refund dan penukaran masih menunggu keputusan panitia.',
  },
]
