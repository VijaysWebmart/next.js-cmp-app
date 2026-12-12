import { Container } from '@/components/layout/container'
import { cn } from '@/lib/cn'
import type { StatsBlock } from '@/payload-types'

import { SectionHeading } from '../../components/section-heading'
import { BlockSection } from '../../components/section'
import { StatsTicker } from './ticker'

const lgColumns = ['', 'lg:grid-cols-1', 'lg:grid-cols-2', 'lg:grid-cols-3', 'lg:grid-cols-4', 'lg:grid-cols-5', 'lg:grid-cols-6']

export function StatsBlockComponent({ block }: { block: StatsBlock }) {
  const { design } = block
  const style = design.style ?? 'divided'
  const items = block.items ?? []
  const centered = design.align !== 'left'

  if (style === 'ticker') {
    return (
      <BlockSection design={design} label={block.heading}>
        {block.heading || block.intro || block.eyebrow ? (
          <Container className="mb-12">
            <SectionHeading eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} align={design.align} />
          </Container>
        ) : null}
        <StatsTicker items={items} />
      </BlockSection>
    )
  }

  return (
    <BlockSection design={design} label={block.heading}>
      <Container>
        <SectionHeading eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} align={design.align} />
        <dl
          className={cn(
            'grid grid-cols-1 gap-8 xs:grid-cols-2',
            lgColumns[Math.min(items.length, 6)],
            (block.heading || block.intro) && 'mt-12',
          )}
        >
          {items.map((item, index) => (
            <div
              key={item.id ?? index}
              className={cn(
                'flex flex-col-reverse gap-2',
                style === 'divided' && 'border-l-2 border-primary/30 pl-6',
                style === 'cards' && 'rounded-2xl border bg-surface p-6 shadow-xs',
                centered && style !== 'divided' && 'items-center text-center',
              )}
            >
              <dt className="grid gap-1">
                <span className="font-semibold">{item.label}</span>
                {item.description ? (
                  <span className="text-sm text-muted-foreground">{item.description}</span>
                ) : null}
              </dt>
              <dd className="text-4xl font-bold tracking-tight text-primary tabular-nums sm:text-5xl">{item.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </BlockSection>
  )
}
