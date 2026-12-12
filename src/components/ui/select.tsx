import { ChevronDown } from 'lucide-react'
import type { SelectHTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

import { fieldBase } from './field-styles'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[]
  /** Renders a first, empty option. */
  placeholder?: string
}

/** Native select: accessible and keyboard-friendly by default, styled to match inputs. */
export function Select({ className, options, placeholder, defaultValue, ...props }: SelectProps) {
  return (
    <div className={cn('relative', className)}>
      <select
        className={cn(fieldBase, 'h-10 appearance-none py-2 pr-9')}
        defaultValue={placeholder && defaultValue === undefined && props.value === undefined ? '' : defaultValue}
        {...props}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  )
}
