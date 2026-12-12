import type { CSSProperties } from 'react'

import { cn } from '@/lib/cn'
import type { StatsBlock } from '@/payload-types'

type Stat = NonNullable<StatsBlock['items']>[number]

/** Each copy repeats the stats until it is wide enough to fill large screens without a gap. */
const MIN_PER_COPY = 6

function Item({ item, hidden }: { item: Stat; hidden: boolean }) {
  return (
    <div
      className={cn(
        'flex w-64 shrink-0 flex-col gap-2 border-l border-current/10 px-8 sm:w-72',
        hidden && 'motion-reduce:hidden',
      )}
    >
      <span className="text-sm font-medium tracking-wide text-muted-foreground uppercase">{item.label}</span>
      <span className="text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">{item.value}</span>
      {item.description ? <span className="text-sm text-muted-foreground">{item.description}</span> : null}
    </div>
  )
}

/**
 * Stats scrolling sideways in an endless loop. Pauses on hover; with reduced motion it becomes
 * a static, wrapping row. Screen readers get the list once, as a description list.
 */
export function StatsTicker({ items }: { items: Stat[] }) {
  const repeat = Math.max(1, Math.ceil(MIN_PER_COPY / Math.max(items.length, 1)))
  const copy = Array.from({ length: repeat }, () => items).flat()
  const style = { '--marquee-duration': `${copy.length * 5}s` } as CSSProperties

  return (
    <>
      <dl className="sr-only">
        {items.map((item, index) => (
          <div key={item.id ?? index}>
            <dt>{[item.label, item.description].filter(Boolean).join(', ')}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
      <div
        aria-hidden="true"
        className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] motion-reduce:[mask-image:none]"
      >
        <div
          style={style}
          className="flex w-max motion-safe:animate-marquee motion-safe:hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-8"
        >
          {[0, 1].map((copyIndex) =>
            copy.map((item, index) => (
              // With reduced motion only the first set is shown, once, as a static row.
              <Item key={`${copyIndex}-${index}`} item={item} hidden={copyIndex === 1 || index >= items.length} />
            )),
          )}
        </div>
      </div>
    </>
  )
}
