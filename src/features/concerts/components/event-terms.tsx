import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

import { detailCopy } from '../data/detail-copy'
import { terms } from '../data/faqs'

/** Syarat sebelum beli: aturan usia, barang terlarang, dan kebijakan refund dari data `terms`. */
export function EventTerms() {
  return (
    <section aria-labelledby="terms-heading" className="flex flex-col gap-4">
      <h2
        id="terms-heading"
        className="text-2xl leading-[30px] font-medium tracking-tight text-foreground md:text-[32px] md:leading-[38px]"
      >
        {detailCopy.terms.title}
      </h2>
      <Accordion type="multiple" className="max-w-3xl">
        {terms.map((item) => (
          <AccordionItem key={item.id} value={item.id}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
