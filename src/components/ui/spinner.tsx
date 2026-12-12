import { cn } from '@/lib/cn'
import type { Size } from '@/types/common'

const sizes: Record<Size, string> = {
  sm: 'size-4',
  md: 'size-5',
  lg: 'size-8',
}

export interface SpinnerProps {
  size?: Size
  /** Accessible label. Pass null when the spinner is decorative (e.g. inside a labelled button). */
  label?: string | null
  className?: string
}

export function Spinner({ size = 'md', label = 'Loading', className }: SpinnerProps) {
  return (
    <span
      role={label ? 'status' : undefined}
      aria-hidden={label ? undefined : true}
      className={cn('inline-flex', className)}
    >
      <svg className={cn('animate-spin', sizes[size])} viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z" />
      </svg>
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  )
}
