import { Quote } from 'lucide-react'

import { Container } from '@/components/layout/container'
import { cn } from '@/lib/cn'
import type { TestimonialsBlock } from '@/payload-types'

import { Reveal } from '../../components/animate'
import { CmsImage, isMedia } from '../../components/cms-image'
import { SectionHeading } from '../../components/section-heading'
import { BlockSection } from '../../components/section'

type Item = NonNullable<TestimonialsBlock['items']>[number]

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function Person({ item, size = 'md' }: { item: Item; size?: 'md' | 'lg' }) {
  const avatarSize = size === 'lg' ? 'size-14' : 'size-11'
  return (
    <figcaption className={cn('flex items-center gap-3', size === 'lg' && 'justify-center')}>
      <span
        className={cn(
          'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-sm font-semibold text-primary ring-2 ring-surface',
          avatarSize,
        )}
      >
        {isMedia(item.avatar) ? (
          <CmsImage media={item.avatar} fill sizes="56px" alt="" />
        ) : (
          <span aria-hidden="true">{initials(item.name)}</span>
        )}
      </span>
      <span className="grid text-left">
        <span className="font-semibold">{item.name}</span>
        {item.role ? <span className="text-sm text-muted-foreground">{item.role}</span> : null}
      </span>
    </figcaption>
  )
}

function QuoteCard({ item }: { item: Item }) {
  return (
    <figure className="mb-6 flex break-inside-avoid flex-col gap-6 rounded-2xl border bg-surface p-6 shadow-xs sm:p-7">
      <blockquote className="text-pretty">
        <p>“{item.quote}”</p>
      </blockquote>
      <Person item={item} />
    </figure>
  )
}

function MarqueeCard({ item }: { item: Item }) {
  return (
    <figure className="flex w-[340px] shrink-0 flex-col justify-between rounded-[20px] border bg-surface/90 p-7 shadow-xs transition-[background-color,box-shadow] duration-300 hover:bg-surface hover:shadow-md sm:w-[360px]">
      <blockquote className="line-clamp-4 text-pretty text-foreground">
        <p>“{item.quote}”</p>
      </blockquote>
      <div>
        <div className="my-6 h-px w-full bg-border" />
        <Person item={item} />
      </div>
    </figure>
  )
}

export function TestimonialsBlockComponent({ block }: { block: TestimonialsBlock }) {
  const { design } = block
  const items = block.items ?? []
  const [first, ...rest] = items
  const hasHeading = Boolean(block.heading || block.intro)

  if (design.layout === 'marquee' && items.length) {
    return (
      <BlockSection design={design} label={block.heading ?? 'Testimonials'}>
        <Container>
          <Reveal>
            <SectionHeading eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} align={design.align} />
          </Reveal>
        </Container>
        <Reveal delay={0.15} className={cn(hasHeading && 'mt-12 sm:mt-16')}>
          <div className="group overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
            <div className="flex w-max gap-6 pr-6 animate-marquee group-hover:[animation-play-state:paused]">
              {[0, 1].map((dup) => (
                <div key={dup} aria-hidden={dup === 1} className="flex shrink-0 gap-6">
                  {items.map((item, index) => (
                    <MarqueeCard key={`${dup}-${item.id ?? index}`} item={item} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </BlockSection>
    )
  }

  if (design.layout === 'featured' && first) {
    return (
      <BlockSection design={design} label={block.heading ?? 'Testimonials'}>
        <Container>
          <SectionHeading eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} align={design.align} />
          <figure className={cn('mx-auto grid max-w-3xl justify-items-center gap-8 text-center', hasHeading && 'mt-12')}>
            <Quote aria-hidden="true" className="size-10 text-primary/40" />
            <blockquote className="text-2xl font-medium tracking-tight text-balance sm:text-3xl">
              <p>“{first.quote}”</p>
            </blockquote>
            <Person item={first} size="lg" />
          </figure>
          {rest.length ? (
            <div className="mt-16 columns-1 gap-6 md:columns-2 lg:columns-3">
              {rest.map((item, index) => (
                <QuoteCard key={item.id ?? index} item={item} />
              ))}
            </div>
          ) : null}
        </Container>
      </BlockSection>
    )
  }

  return (
    <BlockSection design={design} label={block.heading ?? 'Testimonials'}>
      <Container>
        <SectionHeading eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} align={design.align} />
        <div className={cn('columns-1 gap-6 md:columns-2 lg:columns-3', hasHeading && 'mt-12 sm:mt-16')}>
          {items.map((item, index) => (
            <QuoteCard key={item.id ?? index} item={item} />
          ))}
        </div>
      </Container>
    </BlockSection>
  )
}
