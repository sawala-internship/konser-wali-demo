import { z } from 'zod'

const whatsapp = z
  .string()
  .trim()
  .regex(/^(08|\+62)\d{7,12}$/, 'Nomornya diawali 08 atau +62, ya.')

/** Umur dalam tahun penuh pada tanggal `today`. */
export function getAge(birthDate: string, today = new Date()) {
  const [year = 0, month = 0, day = 0] = birthDate.split('-').map(Number)
  const age = today.getFullYear() - year
  const hadBirthday =
    today.getMonth() + 1 > month ||
    (today.getMonth() + 1 === month && today.getDate() >= day)
  return hadBirthday ? age : age - 1
}

export function needsParentConsent(birthDate: string, today = new Date()) {
  return birthDate !== '' && getAge(birthDate, today) < 18
}

export const buyerSchema = z
  .object({
    name: z.string().trim().min(3, 'Namanya minimal 3 karakter, ya.'),
    email: z.email('Emailnya kayaknya ada yang typo, cek lagi ya.'),
    whatsapp,
    birthDate: z.iso.date('Isi tanggal lahirmu dulu, ya.').refine((value) => {
      const age = getAge(value)
      return age >= 0 && age < 120
    }, 'Tanggal lahirnya belum benar, cek lagi ya.'),
    parentConsent: z.boolean(),
    parentContact: z.string().trim(),
    paymentMethod: z.enum(['qris', 'virtual-account', 'e-wallet']),
    terms: z
      .boolean()
      .refine((value) => value, 'Setujui syaratnya dulu untuk lanjut bayar.'),
  })
  .superRefine((value, context) => {
    if (!needsParentConsent(value.birthDate)) return
    if (!value.parentConsent) {
      context.addIssue({
        code: 'custom',
        path: ['parentConsent'],
        message: 'Kamu di bawah 18 tahun, jadi perlu persetujuan orang tua.',
      })
    }
    if (!whatsapp.safeParse(value.parentContact).success) {
      context.addIssue({
        code: 'custom',
        path: ['parentContact'],
        message: 'Isi nomor orang tua, diawali 08 atau +62.',
      })
    }
  })

export type BuyerValues = z.infer<typeof buyerSchema>
