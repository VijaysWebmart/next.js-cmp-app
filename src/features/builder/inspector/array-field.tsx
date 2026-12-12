'use client'

import { ChevronDown, ChevronUp, Copy, Plus, Trash2 } from 'lucide-react'
import type { ArrayField as ArrayFieldConfig } from 'payload'
import { useState } from 'react'

import { cn } from '@/lib/cn'

import { isRecord, moveItem, newId, type Path, withFreshIds } from '../lib/data'
import { defaultsFor } from '../lib/schema'
import { IconButton } from './controls'
import { FieldList, type FieldListProps, fieldLabel } from './fields'

const LABEL_KEYS = ['title', 'name', 'question', 'label', 'value', 'caption', 'text']

function rowTitle(row: unknown, fallback: string): string {
  if (!isRecord(row)) return fallback
  for (const key of LABEL_KEYS) {
    const value = row[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  const link = row.link
  if (isRecord(link) && typeof link.label === 'string' && link.label.trim()) return link.label.trim()
  return fallback
}

/** Repeatable rows (features, plans, questions…) with add, reorder, duplicate and remove. */
export function ArrayField({
  field,
  value,
  path,
  ...rest
}: Omit<FieldListProps, 'fields' | 'siblingData'> & { field: ArrayFieldConfig; value: unknown }) {
  const rows = Array.isArray(value) ? (value as Record<string, unknown>[]) : []
  const [openId, setOpenId] = useState<string | null>(null)
  const singular = typeof field.labels?.singular === 'string' ? field.labels.singular : 'Item'
  const label = fieldLabel(field)
  const max = field.maxRows ?? Infinity
  const min = field.minRows ?? 0
  const update = (next: Record<string, unknown>[]) => rest.onChange(path, next, `${path.join('.')}:rows`)

  const add = () => {
    const row = { id: newId(), ...defaultsFor(field.fields) }
    update([...rows, row])
    setOpenId(row.id)
  }

  return (
    <fieldset className="min-w-0 space-y-2">
      <legend className="mb-2 flex w-full items-center justify-between text-[13px] font-medium">
        <span>
          {label} <span className="font-normal text-muted-foreground">({rows.length})</span>
        </span>
      </legend>
      <ul className="space-y-1.5">
        {rows.map((row, index) => {
          const id = String(row.id ?? index)
          const open = openId === id
          const rowPath: Path = [...path, index]
          return (
            <li key={id} className={cn('rounded-lg border bg-surface', open && 'ring-1 ring-primary/30')}>
              <div className="flex items-center gap-1 py-1 pr-1 pl-3">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? null : id)}
                  className="flex min-w-0 flex-1 items-center gap-2 py-1 text-left text-[13px] focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <span className="text-xs tabular-nums text-muted-foreground">{String(index + 1).padStart(2, '0')}</span>
                  <span className="truncate font-medium">{rowTitle(row, `${singular} ${index + 1}`)}</span>
                </button>
                <IconButton label={`Move ${singular} up`} disabled={index === 0} onClick={() => update(moveItem(rows, index, index - 1))}>
                  <ChevronUp aria-hidden="true" />
                </IconButton>
                <IconButton
                  label={`Move ${singular} down`}
                  disabled={index === rows.length - 1}
                  onClick={() => update(moveItem(rows, index, index + 1))}
                >
                  <ChevronDown aria-hidden="true" />
                </IconButton>
                <IconButton
                  label={`Duplicate ${singular}`}
                  disabled={rows.length >= max}
                  onClick={() => {
                    const copy = withFreshIds(row)
                    update([...rows.slice(0, index + 1), copy, ...rows.slice(index + 1)])
                  }}
                >
                  <Copy aria-hidden="true" />
                </IconButton>
                <IconButton
                  label={`Remove ${singular}`}
                  tone="danger"
                  disabled={rows.length <= min}
                  onClick={() => update(rows.filter((_, i) => i !== index))}
                >
                  <Trash2 aria-hidden="true" />
                </IconButton>
              </div>
              {open ? (
                <div className="space-y-4 border-t px-3 pt-3 pb-4">
                  <FieldList {...rest} fields={field.fields} siblingData={row} path={rowPath} />
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>
      {rows.length < max ? (
        <button
          type="button"
          onClick={add}
          className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed text-[13px] font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Plus aria-hidden="true" className="size-4" /> Add {singular.toLowerCase()}
        </button>
      ) : (
        <p className="text-xs text-muted-foreground">Maximum of {max} reached.</p>
      )}
    </fieldset>
  )
}
