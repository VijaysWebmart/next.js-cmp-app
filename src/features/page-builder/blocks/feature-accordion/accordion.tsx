'use client'

import { ChevronDown } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

import { cn } from '@/lib/cn'

export interface AccordionItem {
  key: string
  title: string
  text?: string | null
  icon?: ReactNode
  link?: ReactNode
}

interface Props {
  items: AccordionItem[]
  /** One image (or null) per item, rendered on the server. */
  images: (ReactNode | null)[]
  mediaLeft: boolean
}

/**
 * One feature is always open. The image beside the list follows the open feature; a feature
 * without its own image keeps showing the closest image before it.
 */
export function FeatureAccordion({ items, images, mediaLeft }: Props) {
  const [open, setOpen] = useState(0)
  const baseId = useId()
  const imageIndex = (index: number) => {
    for (let i = index; i >= 0; i--) if (images[i]) return i
    return images.findIndex(Boolean)
  }
  const visible = imageIndex(open)
  const hasImages = visible !== -1

  return (
    <div className={cn('grid items-start gap-8 lg:gap-14', hasImages && 'lg:grid-cols-2')}>
      {hasImages ? (
        <div
          className={cn(
            'relative aspect-4/3 overflow-hidden rounded-3xl border bg-muted shadow-lg lg:sticky lg:top-24 lg:aspect-auto lg:h-[min(38rem,75vh)]',
            !mediaLeft && 'lg:order-last',
          )}
        >
          {images.map((image, index) =>
            image ? (
              <div
                key={items[index]?.key ?? index}
                aria-hidden={index !== visible}
                className={cn(
                  'absolute inset-0 transition-[opacity,scale] duration-500 ease-out',
                  index === visible ? 'scale-100 opacity-100' : 'scale-[1.02] opacity-0',
                )}
              >
                {image}
              </div>
            ) : null,
          )}
        </div>
      ) : null}

      <ul className="grid gap-3">
        {items.map((item, index) => {
          const expanded = index === open
          const buttonId = `${baseId}-button-${index}`
          const panelId = `${baseId}-panel-${index}`
          return (
            <li
              key={item.key}
              className={cn(
                'rounded-2xl border transition-[background-color,box-shadow,border-color] duration-300',
                expanded ? 'border-primary/30 bg-surface shadow-md' : 'bg-surface/40 hover:bg-surface',
              )}
            >
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => setOpen(index)}
                  className="flex w-full items-center gap-4 rounded-2xl px-5 py-4 text-left text-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-6"
                >
                  {item.icon ? (
                    <span
                      className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-xl ring-1 transition-colors',
                        expanded
                          ? 'bg-primary text-primary-foreground ring-primary'
                          : 'bg-primary/10 text-primary ring-primary/15',
                      )}
                    >
                      {item.icon}
                    </span>
                  ) : null}
                  <span className="flex-1">{item.title}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={cn('size-5 shrink-0 text-muted-foreground transition-transform duration-300', expanded && 'rotate-180')}
                  />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                inert={!expanded}
                className={cn(
                  'grid transition-[grid-template-rows] duration-300 ease-out',
                  expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                )}
              >
                <div className="overflow-hidden">
                  <div className={cn('grid gap-3 px-5 pb-5 sm:px-6', item.icon ? 'sm:pl-20' : undefined)}>
                    {item.text ? <p className="text-pretty text-muted-foreground">{item.text}</p> : null}
                    {item.link}
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
