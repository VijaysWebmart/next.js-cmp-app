import { cn } from '@/lib/cn'

export interface SectionHeadingProps {
  eyebrow?: string | null
  heading?: string | null
  intro?: string | null
  align?: 'center' | 'left' | null
  className?: string
}

/** Consistent eyebrow + H2 + intro used at the top of content sections. */
export function SectionHeading({ eyebrow, heading, intro, align = 'center', className }: SectionHeadingProps) {
  if (!eyebrow && !heading && !intro) return null
  const centered = align !== 'left'
  return (
    <div className={cn('grid max-w-2xl gap-3', centered && 'mx-auto text-center', className)}>
      {eyebrow ? <p className="text-sm font-semibold tracking-wide text-primary">{eyebrow}</p> : null}
      {heading ? (
        <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{heading}</h2>
      ) : null}
      {intro ? <p className="text-lg text-pretty text-muted-foreground">{intro}</p> : null}
    </div>
  )
}
