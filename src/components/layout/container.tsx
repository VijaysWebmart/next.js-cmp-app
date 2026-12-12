import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

const widths = {
  sm: 'max-w-3xl',
  md: 'max-w-5xl',
  lg: 'max-w-7xl',
  full: 'max-w-none',
} as const

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: keyof typeof widths
}

export function Container({ size = 'lg', className, ...props }: ContainerProps) {
  return <div className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', widths[size], className)} {...props} />
}
