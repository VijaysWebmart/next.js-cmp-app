import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

/** Decorative placeholder. Wrap groups in an element with role="status", aria-busy="true" and an aria-label. */
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-md bg-muted', className)} {...props} />
}
