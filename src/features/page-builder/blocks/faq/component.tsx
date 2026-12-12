import { Plus } from 'lucide-react'

import { Container } from '@/components/layout/container'
import { cn } from '@/lib/cn'
import type { FaqBlock } from '@/payload-types'

import { RichText, richTextToPlainText } from '../../components/rich-text'
import { SectionHeading } from '../../components/section-heading'
import { BlockSection } from '../../components/section'

export function FaqBlockComponent({ block }: { block: FaqBlock }) {
  const { design } = block
  const items = block.items ?? []
  const split = design.layout !== 'stacked'

  // FAQPage structured data helps search engines show rich results.
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: richTextToPlainText(item.answer) },
    })),
  }

  const list = (
    <div className="divide-y rounded-2xl border bg-surface shadow-xs">
      {items.map((item, index) => (
        <details key={item.id ?? index} className="group px-5 sm:px-6 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-md py-5 text-left font-semibold">
            <span>{item.question}</span>
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full border text-muted-foreground transition-transform duration-200 group-open:rotate-45"
            >
              <Plus className="size-4" />
            </span>
          </summary>
          <RichText data={item.answer} size="sm" className="pb-5 text-muted-foreground" />
        </details>
      ))}
    </div>
  )

  return (
    <BlockSection design={design} label={block.heading ?? 'Frequently asked questions'}>
      <script
        type="application/ld+json"
        // JSON.stringify output is safe here; "<" is escaped to avoid closing the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />
      {split ? (
        <Container className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <SectionHeading
            eyebrow={block.eyebrow}
            heading={block.heading}
            intro={block.intro}
            align="left"
            className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start"
          />
          <div className="lg:col-span-8">{list}</div>
        </Container>
      ) : (
        <Container size="md">
          <SectionHeading eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />
          <div className={cn((block.heading || block.intro) && 'mt-12')}>{list}</div>
        </Container>
      )}
    </BlockSection>
  )
}
