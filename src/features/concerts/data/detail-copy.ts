/**
 * Teks halaman detail event. Teks momen diambil dari PRD bagian "2. Detail
 * Event". Label yang hanya menamai isi PRD diambil dari desain Stitch.
 * Angka batas tiket tidak ditulis di sini, tetapi diberikan dari `MAX_TICKETS`.
 */
export const detailCopy = {
  header: {
    backLabel: 'Kembali ke jadwal konser',
  },
  overview: {
    dateLabel: 'Tanggal',
    timeLabel: 'Waktu',
    time: (gateTime: string, startTime: string) =>
      `Gate ${gateTime} · Mulai ${startTime}`,
    mapLabel: 'Peta',
    mapLabelHidden: (venue: string) => `lokasi ${venue}`,
    newTab: '(membuka tab baru)',
  },
  venueMap: {
    title: 'Denah zona panggung',
    note: 'Non-seated / zona',
    stage: 'Panggung Wali',
    zones: {
      festival: 'Festival (Berdiri)',
      'tribun-vip': 'Tribun VIP',
      'tribun-reguler': 'Reg',
    },
    description: (names: string[]) =>
      `Denah posisi panggung dan area tiket: ${names.join(', ')}`,
  },
  tickets: {
    title: 'Mau nonton dari mana?',
    subtitle: (max: number) =>
      `Pilih kategori dan jumlah tiket (maksimal ${max} tiket per transaksi).`,
    limit: (max: number) =>
      `Maksimal ${max} tiket per orang, biar yang lain kebagian.`,
    soldOut: 'Yah, kategori ini udah ludes. Cek yang lain, yuk!',
    quantityLabel: 'Jumlah',
    quantityGroup: (name: string) => `Jumlah tiket ${name}`,
    increase: (name: string) => `Tambah tiket ${name}`,
    decrease: (name: string) => `Kurangi tiket ${name}`,
    empty: 'Kategori tiket untuk kota ini belum tersedia.',
  },
  summary: {
    title: 'Ringkasan pilihan',
    subtotalLabel: 'Total sementara',
    nothingSelected: 'Pilih tiketnya dulu, ya.',
    selected: (count: number) => `${count} tiket dipilih`,
    cta: 'Lanjut Bayar',
    saveError: 'Pesananmu belum tersimpan. Coba lagi, ya.',
  },
  terms: {
    title: 'Syarat sebelum beli',
  },
} as const
