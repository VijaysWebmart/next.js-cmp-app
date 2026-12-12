import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

type DivProps = HTMLAttributes<HTMLDivElement>

export function Card({ className, ...props }: DivProps) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col rounded-lg border bg-surface text-surface-foreground shadow-xs',
        className,
      )}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: DivProps) {
  return <div className={cn('grid gap-1.5 p-5 pb-0 sm:p-6 sm:pb-0', className)} {...props} />
}

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Heading level. Pick the one that keeps the page outline in order (default h3). */
  as?: 'h2' | 'h3' | 'h4'
}

export function CardTitle({ as: Heading = 'h3', className, ...props }: CardTitleProps) {
  return <Heading className={cn('text-lg font-semibold leading-tight break-words', className)} {...props} />
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-sm text-muted-foreground break-words', className)} {...props} />
}

export function CardContent({ className, ...props }: DivProps) {
  return <div className={cn('flex-1 p-5 sm:p-6', className)} {...props} />
}

export function CardFooter({ className, ...props }: DivProps) {
  return <div className={cn('flex flex-wrap items-center gap-2 p-5 pt-0 sm:p-6 sm:pt-0', className)} {...props} />
}
