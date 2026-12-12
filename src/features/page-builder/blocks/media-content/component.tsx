import { Check } from 'lucide-react'

import { Container } from '@/components/layout/container'
import { cn } from '@/lib/cn'
import type { MediaContentBlock } from '@/payload-types'

import { CountUp, Reveal } from '../../components/animate'
import { CmsImage, isMedia } from '../../components/cms-image'
import { CmsLinkGroup } from '../../components/cms-link'
import { RichText } from '../../components/rich-text'
import { BlockSection } from '../../components/section'

export function MediaContentBlockComponent({ block }: { block: MediaContentBlock }) {
  const { design } = block
  const mediaRight = design.mediaPosition === 'right'
  const framed = design.mediaStyle === 'framed'

  const hasFloatingStat = typeof block.floatingStat?.value === 'number'
  const hasFloatingMedia = isMedia(block.floatingMedia)

  return (
    <BlockSection design={design} label={block.heading}>
      <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        <div className={cn('relative', mediaRight && 'lg:order-last')}>
          <Reveal>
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
          </Reveal>
          {hasFloatingStat ? (
            <Reveal
              direction="right"
              delay={0.2}
              className="absolute top-[42%] right-3 z-10 sm:right-6"
            >
              <div className="rounded-2xl border bg-warning-subtle px-5 py-3 text-foreground shadow-lg">
                <p className="text-2xl font-bold tracking-tight sm:text-3xl">
                  <CountUp
                    value={block.floatingStat!.value!}
                    prefix={block.floatingStat?.prefix ?? ''}
                    suffix={block.floatingStat?.suffix ?? ''}
                  />
                </p>
                {block.floatingStat?.label ? (
                  <p className="text-xs font-medium text-muted-foreground">{block.floatingStat.label}</p>
                ) : null}
              </div>
            </Reveal>
          ) : null}
          {hasFloatingMedia ? (
            <Reveal
              direction="right"
              delay={0.35}
              className="absolute right-4 -bottom-6 z-10 w-40 overflow-hidden rounded-xl border bg-surface shadow-xl sm:right-8 sm:w-48"
            >
              <CmsImage media={block.floatingMedia} sizes="192px" className="w-full object-cover" />
            </Reveal>
          ) : null}
        </div>
        <div className="grid gap-4">
          <Reveal delay={0.1}>
            {block.eyebrow ? <p className="mb-2 text-sm font-semibold tracking-wide text-primary">{block.eyebrow}</p> : null}
            <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{block.heading}</h2>
          </Reveal>
          <Reveal delay={0.2}>
            <RichText data={block.richText} className="text-muted-foreground" />
          </Reveal>
          {block.checklist?.length ? (
            <ul className={cn('mt-2 grid gap-x-6 gap-y-3', block.checklist.length >= 4 && 'sm:grid-cols-2')}>
              {block.checklist.map((point, index) => (
                <li key={point.id ?? index}>
                  <Reveal delay={Math.min(0.25 + index * 0.06, 0.55)}>
                    <div className="flex items-start gap-3 font-medium">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check aria-hidden="true" className="size-3" strokeWidth={3} />
                      </span>
                      {point.text}
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          ) : null}
          <Reveal delay={0.35}>
            <CmsLinkGroup links={block.links} size="md" className="mt-4" />
          </Reveal>
        </div>
      </Container>
    </BlockSection>
  )
}
