'use client'

import { useState } from 'react'

import { BlockIcon } from '@/features/page-builder/components/icon'
import { cn } from '@/lib/cn'

import { FieldShell } from './controls'

/** Visual icon grid for `icon` select fields. */
export function IconField({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { label: string; value: string }[]
  value: string | null | undefined
  onChange: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const current = options.find((option) => option.value === value)

  return (
    <FieldShell label={label}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((state) => !state)}
        className="flex h-10 w-full items-center gap-2 rounded-md border border-input bg-surface px-3 text-sm shadow-xs hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-ring"
      >
        <span className="inline-flex size-6 items-center justify-center rounded bg-primary/10 text-primary">
          <BlockIcon name={value} className="size-4" />
        </span>
        <span className="flex-1 text-left">{current?.label ?? 'Choose an icon'}</span>
        <span className="text-xs text-muted-foreground">{open ? 'Close' : 'Change'}</span>
      </button>
      {open ? (
        <div role="listbox" aria-label={label} className="grid grid-cols-6 gap-1 rounded-md border bg-surface p-1.5">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              aria-label={option.label}
              title={option.label}
              onClick={() => {
                onChange(option.value)
                setOpen(false)
              }}
              className={cn(
                'flex aspect-square items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring',
                option.value === value && 'bg-primary/10 text-primary',
              )}
            >
              <BlockIcon name={option.value} className="size-4" />
            </button>
          ))}
        </div>
      ) : null}
    </FieldShell>
  )
}
