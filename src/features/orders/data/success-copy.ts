/**
 * Teks halaman berhasil. Judul, subjudul, peringatan QR, dan tombol unduh
 * dari PRD. Label lain dari desain Stitch dan hanya menamai hal yang ada di
 * PRD. Teks kartu kondisi dari tabel kondisi Payment Page.
 */
export const successCopy = {
  brand: 'WALI LIVE',
  title: 'Yeay, tiketmu aman!',
  subtitle: 'E-ticket juga udah meluncur ke emailmu.',
  orderNumberLabel: 'No. Pesanan:',
  backHome: 'Kembali ke Beranda',
  qrWarning: 'Jangan pamer QR di medsos, ya. Nanti dipakai orang lain.',
  tickets: {
    heading: (count: number) => `E-Ticket Kamu (${count} Tiket)`,
    rule: '1 QR = 1× masuk',
    label: (index: number, total: number) => `Tiket ${index} dari ${total}`,
    paid: 'Lunas',
    holder: 'Pemegang',
    qrLabel: (index: number, total: number, code: string) =>
      `QR tiket ${index} dari ${total}, kode ${code}`,
  },
  actions: {
    label: 'Aksi tiket',
    download: 'Download E-Ticket',
    calendar: 'Simpan ke Kalender',
    share: 'Bagikan ke WhatsApp',
    newTab: '(buka di tab baru)',
  },
  share: {
    message: (title: string, venue: string, date: string) =>
      `Aku nonton ${title} di ${venue}, ${date}. Yuk, ikut!`,
  },
  calendar: {
    description: (gateTime: string, startTime: string) =>
      `Open gate ${gateTime} WIB. Panggung utama Wali mulai pukul ${startTime} WIB.`,
  },
  guide: {
    heading: 'Panduan hari-H',
    gate: {
      title: (gateTime: string) => `Open gate ${gateTime}`,
      description: (startTime: string) =>
        `Datang lebih awal biar santai. Panggung utama Wali mulai pukul ${startTime} WIB.`,
    },
  },
  states: {
    loading: 'Memuat tiketmu…',
    empty: {
      title: 'Belum ada pesanan.',
      description: 'Pilih kota dan tiketmu dulu, ya.',
      action: 'Lihat Jadwal',
    },
    waiting: {
      title: 'Lagi nunggu pembayaranmu.',
      action: 'Lanjut Bayar',
    },
    expired: {
      title: 'Waktunya habis.',
      description: 'Pilih tiket lagi, ya.',
      action: 'Pilih Tiket Lagi',
    },
    error: {
      title: 'Tiketmu belum bisa ditampilkan.',
      description: 'Coba buka lagi dari email e-ticket, ya.',
      action: 'Lihat Jadwal',
    },
  },
} as const
