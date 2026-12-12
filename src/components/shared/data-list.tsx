import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

export interface DataListItem {
  label: string
  value: ReactNode
}

export interface DataListProps {
  items: DataListItem[]
  /** Shown when a value is null, undefined or an empty string. */
  fallback?: ReactNode
  className?: string
}

/** Key/value list (description list) for detail views. Stacks on mobile. */
export function DataList({ items, fallback = '—', className }: DataListProps) {
  return (
    <dl className={cn('divide-y rounded-lg border', className)}>
      {items.map((item) => (
        <div key={item.label} className="grid gap-1 px-4 py-3 sm:grid-cols-3 sm:gap-4">
          <dt className="text-sm font-medium text-muted-foreground">{item.label}</dt>
          <dd className="text-sm break-words sm:col-span-2">
            {item.value === null || item.value === undefined || item.value === '' ? (
              <span className="text-muted-foreground">{fallback}</span>
            ) : (
              item.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
