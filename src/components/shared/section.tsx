import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '@/lib/cn'

export interface SectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title?: ReactNode
  description?: ReactNode
}

export function Section({ title, description, className, children, id, ...props }: SectionProps) {
  const headingId = title && id ? `${id}-heading` : undefined
  return (
    <section id={id} aria-labelledby={headingId} className={cn('grid gap-6 scroll-mt-24', className)} {...props}>
      {title ? (
        <div className="grid gap-1">
          <h2 id={headingId} className="text-2xl font-semibold tracking-tight">
            {title}
          </h2>
          {description ? <p className="text-muted-foreground">{description}</p> : null}
        </div>
      ) : null}
      {children}
    </section>
  )
}
