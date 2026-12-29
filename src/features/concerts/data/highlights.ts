export interface ConcertHighlight {
  id: 'setlist' | 'lineup'
  title: string
  description: string
  songs?: string[]
}

export const landingCopy = {
  brand: 'WALI LIVE',
  nav: {
    links: [
      { href: '#jadwal', label: 'Jadwal' },
      { href: '#tentang-konser', label: 'Tentang Konser' },
      { href: '#faq', label: 'FAQ' },
    ],
    pendingLabel: 'Cek Pesanan',
    ctaLabel: 'Beli Tiket',
  },
  hero: {
    badge: 'TUR 2026 · 3 KOTA',
    title: 'Nyanyi bareng Wali, yuk!',
    subtitle: 'Ajak teman, siapin suara. Tiketnya tinggal klik.',
    ctaLabel: 'Amankan Tiketku',
    helperText: 'Checkout < 3 menit tanpa bikin akun',
    image: {
      src: '/images/panggung.jpg',
      alt: 'Penampilan panggung konser Wali dengan tata cahaya coral dan biru',
    },
  },
  schedule: {
    title: 'Wali mampir ke mana aja?',
    subtitle:
      'Pilih kota terdekatmu. Maksimal 4 tiket per transaksi, e-ticket langsung meluncur ke email.',
    emptyMessage: 'Jadwal konser belum tersedia. Cek lagi sebentar lagi, ya.',
    availableCta: 'Pilih Kota Ini',
    soldOutCta: 'Tiket Habis',
  },
  about: {
    title: 'Dari Cari Jodoh sampai Baik Baik Sayang, siap karaoke massal?',
    subtitle:
      'Formasi lengkap Wali tampil 90 menit penuh dengan tata panggung spesial tur 2026.',
    cards: [
      {
        id: 'setlist',
        title: 'Setlist Lagu Andalan',
        description: 'Dibawakan langsung bareng Parawali.',
        songs: [
          'Cari Jodoh',
          'Baik Baik Sayang',
          'Dik',
          'Yank',
          'Nenekku Pahlawanku',
          'Tomat',
        ],
      },
      {
        id: 'lineup',
        title: 'Lineup & Jam Pintu',
        description:
          'Open gate pukul 16.30 WIB, penampilan pembuka pukul 18.45 WIB, dan panggung utama Wali mulai pukul 20.00 WIB.',
      },
    ] satisfies ConcertHighlight[],
  },
  setlist: {
    listenLabel: 'Dengarkan',
    listenHidden: (song: string) => `${song} di YouTube (membuka tab baru)`,
    listenUrl: (song: string) =>
      `https://www.youtube.com/results?search_query=${encodeURIComponent(`Wali ${song}`)}`,
  },
  faq: {
    title: 'Masih penasaran?',
    subtitle: 'Hal-hal yang paling sering ditanyain sebelum beli tiket.',
    emptyMessage: 'Belum ada daftar pertanyaan yang tersedia.',
  },
  footer: {
    title: 'Ada kendala? Chat kami aja.',
    organizer:
      'Diselenggarakan oleh Parawali Live · WhatsApp Bantuan 0811-2026-9254',
    pendingLinks: ['Cek Pesanan', 'Syarat & Ketentuan', 'Kebijakan Privasi'],
  },
} as const
