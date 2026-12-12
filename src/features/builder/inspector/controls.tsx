'use client'

import { useId, type ReactNode } from 'react'

import { cn } from '@/lib/cn'

/** Label, help text and error around one inspector control. */
export function FieldShell({
  label,
  htmlFor,
  required,
  description,
  error,
  counter,
  children,
  className,
}: {
  label?: ReactNode
  htmlFor?: string
  required?: boolean
  description?: ReactNode
  error?: string
  counter?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      {label ? (
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor={htmlFor} className="text-[13px] font-medium text-foreground">
            {label}
            {required ? (
              <span aria-hidden="true" className="ml-0.5 text-danger">
                *
              </span>
            ) : null}
          </label>
          {counter ? <span className="text-xs tabular-nums text-muted-foreground">{counter}</span> : null}
        </div>
      ) : null}
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : description ? (
        <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
      ) : null}
    </div>
  )
}

export interface ChoiceOption {
  label: string
  value: string
}

/** Segmented control for 2–4 short choices (radio group semantics). */
export function Segmented({
  label,
  value,
  options,
  onChange,
  size = 'md',
}: {
  label: string
  value: string | null | undefined
  options: ChoiceOption[]
  onChange: (value: string) => void
  size?: 'sm' | 'md'
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex w-full rounded-lg bg-muted p-0.5"
      onKeyDown={(event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
        event.preventDefault()
        const index = options.findIndex((option) => option.value === value)
        const next = options[(index + (event.key === 'ArrowRight' ? 1 : -1) + options.length) % options.length]
        if (next) onChange(next.value)
        const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>('button')
        buttons[options.indexOf(next as ChoiceOption)]?.focus()
      }}
    >
      {options.map((option) => {
        const checked = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked || (!value && option === options[0]) ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={cn(
              'min-w-0 flex-1 truncate rounded-md px-2 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring',
              size === 'sm' ? 'h-7 text-xs' : 'h-8 text-[13px]',
              checked ? 'bg-surface text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export function Switch({
  label,
  checked,
  onChange,
  description,
}: {
  label: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
  description?: ReactNode
}) {
  const id = useId()
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <label htmlFor={id} className="text-[13px] font-medium">
          {label}
        </label>
        {description ? <p className="mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative mt-0.5 inline-flex h-5 w-9 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          checked ? 'bg-primary' : 'bg-input',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform',
            checked && 'translate-x-4',
          )}
        />
      </button>
    </div>
  )
}

/** Small square icon button used in toolbars and list rows. */
export function IconButton({
  label,
  onClick,
  children,
  disabled,
  pressed,
  className,
  tone = 'default',
}: {
  label: string
  onClick?: () => void
  children: ReactNode
  disabled?: boolean
  pressed?: boolean
  className?: string
  tone?: 'default' | 'danger'
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4',
        pressed && 'bg-muted text-foreground',
        tone === 'danger' && 'hover:bg-danger/10 hover:text-danger',
        className,
      )}
    >
      {children}
    </button>
  )
}
