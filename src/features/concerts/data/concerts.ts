import type { Concert } from '../types'

/**
 * Data contoh untuk latihan. Jakarta mengikuti desain. Rincian Bandung dan
 * Surabaya yang tidak ada di desain adalah karangan untuk mengisi halaman.
 */
export const concerts: Concert[] = [
  {
    slug: 'jakarta',
    city: 'Jakarta',
    title: 'Wali Live in Jakarta',
    summary:
      'Konser tunggal 90 menit penuh di ibu kota bersama formasi lengkap Wali.',
    date: '2026-06-14',
    gateTime: '16.30',
    startTime: '20.00',
    venue: {
      name: 'Tennis Indoor Senayan',
      address: 'Jl. Pintu Satu Senayan, Jakarta Pusat',
      mapUrl:
        'https://www.google.com/maps/search/?api=1&query=Tennis+Indoor+Senayan',
    },
    status: 'available',
    categories: [
      {
        id: 'festival',
        name: 'Festival (Berdiri)',
        price: 175_000,
        description:
          'Area depan panggung tanpa kursi, bebas nyanyi bareng lebih dekat.',
        status: 'available',
      },
      {
        id: 'tribun-vip',
        name: 'Tribun VIP (Duduk)',
        price: 350_000,
        description:
          'Posisi tengah paling jelas, jalur masuk cepat, plus lanyard resmi tur 2026.',
        status: 'low',
      },
      {
        id: 'tribun-reguler',
        name: 'Tribun Reguler',
        price: 225_000,
        description:
          'Kursi tribun sisi kiri dan kanan panggung dengan pandangan luas.',
        status: 'sold-out',
      },
    ],
  },
  {
    slug: 'bandung',
    city: 'Bandung',
    title: 'Wali Live in Bandung',
    summary:
      'Konser tunggal 90 menit penuh di Bandung bersama formasi lengkap Wali.',
    date: '2026-06-28',
    gateTime: '16.30',
    startTime: '20.00',
    venue: {
      name: 'Eldorado Dome',
      address: 'Jl. Dr. Setiabudi, Bandung',
      mapUrl:
        'https://www.google.com/maps/search/?api=1&query=Eldorado+Dome+Bandung',
    },
    status: 'low',
    categories: [
      {
        id: 'festival',
        name: 'Festival (Berdiri)',
        price: 150_000,
        description:
          'Area depan panggung tanpa kursi, bebas nyanyi bareng lebih dekat.',
        status: 'low',
      },
      {
        id: 'tribun-vip',
        name: 'Tribun VIP (Duduk)',
        price: 325_000,
        description:
          'Posisi tengah paling jelas, jalur masuk cepat, plus lanyard resmi tur 2026.',
        status: 'sold-out',
      },
    ],
  },
  {
    slug: 'surabaya',
    city: 'Surabaya',
    title: 'Wali Live in Surabaya',
    summary:
      'Konser tunggal 90 menit penuh di Surabaya bersama formasi lengkap Wali.',
    date: '2026-07-12',
    gateTime: '16.30',
    startTime: '20.00',
    venue: {
      name: 'Jatim Expo',
      address: 'Jl. Ahmad Yani, Surabaya',
      mapUrl:
        'https://www.google.com/maps/search/?api=1&query=Jatim+Expo+Surabaya',
    },
    status: 'sold-out',
    categories: [
      {
        id: 'festival',
        name: 'Festival (Berdiri)',
        price: 150_000,
        description:
          'Area depan panggung tanpa kursi, bebas nyanyi bareng lebih dekat.',
        status: 'sold-out',
      },
    ],
  },
]

export function getConcert(slug: string) {
  return concerts.find((concert) => concert.slug === slug)
}

export function lowestPrice(concert: Concert) {
  return Math.min(...concert.categories.map((category) => category.price))
}
