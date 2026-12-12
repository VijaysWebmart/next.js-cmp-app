import { ArrowRight } from 'lucide-react'

import { Container } from '@/components/layout/container'
import { cn } from '@/lib/cn'
import type { FeatureGridBlock } from '@/payload-types'

import { Reveal } from '../../components/animate'
import { CmsImage, isMedia } from '../../components/cms-image'
import { CmsLink, CmsLinkGroup } from '../../components/cms-link'
import { BlockIcon } from '../../components/icon'
import { SectionHeading } from '../../components/section-heading'
import { BlockSection } from '../../components/section'

type Feature = NonNullable<FeatureGridBlock['items']>[number]

const columns = {
  '2': 'sm:grid-cols-2',
  '3': 'sm:grid-cols-2 lg:grid-cols-3',
  '4': 'sm:grid-cols-2 lg:grid-cols-4',
} as const

const SPAN: Record<number, string> = {
  4: 'lg:col-span-4',
  5: 'lg:col-span-5',
  7: 'lg:col-span-7',
  12: 'sm:col-span-2 lg:col-span-12',
}

/**
 * Bento rows on a 12-column grid: wide + narrow pairs alternate with rows of three.
 * Counts that do not divide evenly end on a full-width card or a pair, never a lone small card.
 */
export function bentoSpans(count: number): number[] {
  const spans: number[] = []
  let remaining = count
  let pairRow = 0
  let pairNext = true
  while (remaining > 0) {
    if (remaining === 1) {
      spans.push(12)
      remaining = 0
    } else if (remaining === 2 || remaining === 4 || pairNext) {
      spans.push(...(pairRow % 2 === 0 ? [7, 5] : [5, 7]))
      pairRow++
      remaining -= 2
      pairNext = false
    } else {
      spans.push(4, 4, 4)
      remaining -= 3
      pairNext = true
    }
  }
  return spans
}

function FeatureLink({ item }: { item: Feature }) {
  if (!item.enableLink) return null
  return (
    <CmsLink link={item.link} appearance="link" className="mt-4 text-sm">
      {item.link?.label}
      <ArrowRight aria-hidden="true" className="size-4" />
    </CmsLink>
  )
}

function BentoGrid({ items }: { items: Feature[] }) {
  const spans = bentoSpans(items.length)
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:gap-5">
      {items.map((item, index) => {
        const span = spans[index] ?? 4
        const large = span >= 7
        return (
          <li
            key={item.id ?? index}
            className={cn(
              'relative isolate flex flex-col overflow-hidden rounded-3xl border bg-surface p-6 shadow-xs transition-shadow hover:shadow-md sm:p-8',
              SPAN[span],
              large && 'bg-linear-to-br from-primary/10 via-surface to-surface lg:min-h-72',
            )}
          >
            {item.icon && large ? (
              <BlockIcon
                name={item.icon}
                className="pointer-events-none absolute -right-6 -bottom-6 -z-10 size-44 text-primary/[0.07]"
              />
            ) : null}
            {item.icon ? (
              <span
                className={cn(
                  'mb-6 flex items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15',
                  large ? 'size-14' : 'size-11',
                )}
              >
                <BlockIcon name={item.icon} className={large ? 'size-6' : 'size-5'} />
              </span>
            ) : null}
            <h3 className={cn('font-semibold tracking-tight', large ? 'text-2xl' : 'text-lg')}>{item.title}</h3>
            {item.text ? (
              <p className={cn('mt-2 text-pretty text-muted-foreground', large && 'max-w-md text-lg')}>{item.text}</p>
            ) : null}
            <div className="mt-auto">
              <FeatureLink item={item} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function ImageCardsGrid({ items, cols }: { items: Feature[]; cols: '2' | '3' | '4' }) {
  return (
    <ul className={cn('grid gap-6 lg:gap-8', columns[cols])}>
      {items.map((item, index) => (
        <li key={item.id ?? index} className="flex">
          <Reveal delay={Math.min(index * 0.08, 0.5)} className="flex w-full">
            <div className="group flex w-full flex-col gap-5 rounded-[20px] border bg-surface p-6 shadow-xs transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-md">
              {isMedia(item.image) ? (
                <figure className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-muted">
                  <CmsImage
                    media={item.image}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </figure>
              ) : item.icon ? (
                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
                  <BlockIcon name={item.icon} className="size-6" />
                </span>
              ) : null}
              <div className="space-y-1.5">
                <h3 className="text-xl font-semibold tracking-tight">{item.title}</h3>
                {item.text ? <p className="text-pretty text-muted-foreground">{item.text}</p> : null}
              </div>
              <div className="mt-auto">
                <FeatureLink item={item} />
              </div>
            </div>
          </Reveal>
        </li>
      ))}
    </ul>
  )
}

export function FeatureGridBlockComponent({ block }: { block: FeatureGridBlock }) {
  const { design } = block
  const style = design.style ?? 'cards'
  const centered = style === 'centered'
  const items = block.items ?? []
  const hasHeading = Boolean(block.heading || block.intro)

  return (
    <BlockSection design={design} label={block.heading}>
      <Container>
        <SectionHeading eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} align={design.align} />
        {design.layout === 'bento' ? (
          <div className={cn(hasHeading && 'mt-12 sm:mt-16')}>
            <BentoGrid items={items} />
          </div>
        ) : design.layout === 'imageCards' ? (
          <div className={cn(hasHeading && 'mt-12 sm:mt-16')}>
            <ImageCardsGrid items={items} cols={design.columns ?? '3'} />
          </div>
        ) : (
          <ul
            className={cn(
              'grid gap-6',
              hasHeading && 'mt-12 sm:mt-16',
              columns[design.columns ?? '3'],
              style !== 'cards' && 'gap-y-10 lg:gap-x-10',
            )}
          >
            {items.map((item, index) => (
              <li
                key={item.id ?? index}
                className={cn(
                  'flex flex-col',
                  style === 'cards' && 'rounded-2xl border bg-surface p-6 shadow-xs transition-shadow hover:shadow-md',
                  centered && 'items-center text-center',
                )}
              >
                {item.icon ? (
                  <span className="mb-5 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
                    <BlockIcon name={item.icon} className="size-5" />
                  </span>
                ) : null}
                <h3 className="text-lg font-semibold">{item.title}</h3>
                {item.text ? <p className="mt-2 text-pretty text-muted-foreground">{item.text}</p> : null}
                <FeatureLink item={item} />
              </li>
            ))}
          </ul>
        )}
        <CmsLinkGroup
          links={block.links}
          size="md"
          className={cn('mt-10 sm:mt-12', design.align !== 'left' && 'justify-center')}
        />
      </Container>
    </BlockSection>
  )
}
