import { Check } from 'lucide-react'

import { Container } from '@/components/layout/container'
import { cn } from '@/lib/cn'
import type { MediaContentBlock } from '@/payload-types'

import { CmsImage } from '../../components/cms-image'
import { CmsLinkGroup } from '../../components/cms-link'
import { RichText } from '../../components/rich-text'
import { BlockSection } from '../../components/section'

export function MediaContentBlockComponent({ block }: { block: MediaContentBlock }) {
  const { design } = block
  const mediaRight = design.mediaPosition === 'right'
  const framed = design.mediaStyle === 'framed'

  return (
    <BlockSection design={design} label={block.heading}>
      <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        <div className={cn(mediaRight && 'lg:order-last')}>
          <div
            className={cn(
              'overflow-hidden',
              framed ? 'rounded-3xl border bg-muted p-3 sm:p-4' : 'rounded-2xl border shadow-lg',
            )}
          >
            <CmsImage
              media={block.media}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className={cn(framed && 'rounded-2xl')}
            />
          </div>
        </div>
        <div className="grid gap-4">
          {block.eyebrow ? <p className="text-sm font-semibold tracking-wide text-primary">{block.eyebrow}</p> : null}
          <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{block.heading}</h2>
          <RichText data={block.richText} className="text-muted-foreground" />
          {block.checklist?.length ? (
            <ul className={cn('mt-2 grid gap-x-6 gap-y-3', block.checklist.length >= 4 && 'sm:grid-cols-2')}>
              {block.checklist.map((point, index) => (
                <li key={point.id ?? index} className="flex items-start gap-3 font-medium">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check aria-hidden="true" className="size-3" strokeWidth={3} />
                  </span>
                  {point.text}
                </li>
              ))}
            </ul>
          ) : null}
          <CmsLinkGroup links={block.links} size="md" className="mt-4" />
        </div>
      </Container>
    </BlockSection>
  )
}
