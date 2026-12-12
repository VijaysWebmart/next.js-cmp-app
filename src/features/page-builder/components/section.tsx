import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '@/lib/cn'

import type { Scheme, Spacing } from '../fields/design'

export interface SectionDesign {
  scheme?: Scheme | null
  paddingTop?: Spacing | null
  paddingBottom?: Spacing | null
  anchor?: string | null
}

const schemeClass: Record<Scheme, string | undefined> = {
  default: undefined,
  muted: 'scheme-muted',
  brand: 'scheme-brand',
  dark: 'scheme-dark',
}

const paddingTop: Record<Spacing, string> = {
  none: 'pt-0',
  sm: 'pt-8 sm:pt-10',
  md: 'pt-12 sm:pt-16',
  lg: 'pt-16 sm:pt-24',
  xl: 'pt-24 sm:pt-32',
}

const paddingBottom: Record<Spacing, string> = {
  none: 'pb-0',
  sm: 'pb-8 sm:pb-10',
  md: 'pb-12 sm:pb-16',
  lg: 'pb-16 sm:pb-24',
  xl: 'pb-24 sm:pb-32',
}

export interface BlockSectionProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  design?: SectionDesign | null
  children: ReactNode
  /** Accessible name for the landmark, usually the section heading. */
  label?: string | null
}

/** Outer wrapper for every page-builder block: background scheme, vertical rhythm and anchor id. */
export function BlockSection({ design, children, className, label, ...props }: BlockSectionProps) {
  const scheme = design?.scheme ?? 'default'
  return (
    <section
      id={design?.anchor || undefined}
      aria-label={label || undefined}
      className={cn(
        // overflow-x-clip: decorative glows may bleed vertically but must never cause sideways scrolling.
        'relative isolate scroll-mt-20 overflow-x-clip',
        schemeClass[scheme],
        paddingTop[design?.paddingTop ?? 'lg'],
        paddingBottom[design?.paddingBottom ?? 'lg'],
        className,
      )}
      {...props}
    >
      {children}
    </section>
  )
}
