import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Card, CardContent } from '@/components/ui/card'

import { faqs } from '../data/faqs'
import { landingCopy } from '../data/highlights'

/** Bagian pertanyaan umum konser Wali dengan akordeon yang ramah keyboard. */
export function ConcertFaq() {
  const { faq: faqCopy } = landingCopy

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-20 border-t py-12 md:py-24"
    >
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-6 px-4 md:grid-cols-12 md:gap-8 md:px-8">
        <div className="flex flex-col gap-2 md:col-span-4">
          <h2
            id="faq-heading"
            className="text-2xl font-medium tracking-tight text-foreground md:text-[32px] md:leading-[1.2]"
          >
            {faqCopy.title}
          </h2>
          <p className="text-base text-muted-foreground">{faqCopy.subtitle}</p>
        </div>

        <div className="md:col-span-8">
          {faqs.length === 0 ? (
            <Card>
              <CardContent className="text-base text-muted-foreground">
                {faqCopy.emptyMessage}
              </CardContent>
            </Card>
          ) : (
            <Accordion type="single" collapsible>
              {faqs.map((item) => (
                <AccordionItem key={item.id} value={item.id}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionContent>{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </div>
      </div>
    </section>
  )
}
