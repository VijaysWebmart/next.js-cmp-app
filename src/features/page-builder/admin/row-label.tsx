'use client'

import { useRowLabel } from '@payloadcms/ui'

type RowData = Record<string, unknown> & { link?: { label?: string } }

function pickLabel(data: RowData | undefined): string | undefined {
  if (!data) return undefined
  for (const key of ['title', 'name', 'question', 'label', 'value', 'caption', 'text']) {
    const value = data[key]
    if (typeof value === 'string' && value.trim()) return value
  }
  return undefined
}

/** Shows the item's title/name/question in collapsed array rows instead of "Item 01". */
export function RowLabel() {
  const { data, rowNumber } = useRowLabel<RowData>()
  const label = pickLabel(data)
  const index = String((rowNumber ?? 0) + 1).padStart(2, '0')
  return <span>{label ? `${index} · ${label}` : `Item ${index}`}</span>
}

export function LinkRowLabel() {
  const { data, rowNumber } = useRowLabel<RowData>()
  const label = data?.link?.label
  return <span>{label ? `Button: ${label}` : `Button ${(rowNumber ?? 0) + 1}`}</span>
}

const COLUMN_SIZES: Record<string, string> = {
  full: 'Full width',
  half: 'Half',
  oneThird: 'One third',
  twoThirds: 'Two thirds',
}

export function ColumnRowLabel() {
  const { data, rowNumber } = useRowLabel<RowData & { size?: string }>()
  const size = data?.size ? COLUMN_SIZES[data.size] : undefined
  return <span>{`Column ${(rowNumber ?? 0) + 1}${size ? ` · ${size}` : ''}`}</span>
}
