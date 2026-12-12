'use client'

import { Copy, GripVertical, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'

import { blockSummary, blockVariant, type BlockRow } from '@/features/page-builder/block-summary'
import type { PageBlock } from '@/features/page-builder/render-blocks'
import { cn } from '@/lib/cn'

import { IconButton } from '../inspector/controls'
import { BLOCKS_BY_SLUG } from '../lib/schema'

/** Page outline: select, drag to reorder, duplicate and delete sections. */
export function LayersPanel({
  blocks,
  selectedId,
  errorIndexes,
  onSelect,
  onReorder,
  onDuplicate,
  onRemove,
  onAdd,
}: {
  blocks: PageBlock[]
  selectedId: string | null
  errorIndexes: Set<number>
  onSelect: (id: string) => void
  onReorder: (from: number, to: number) => void
  onDuplicate: (index: number) => void
  onRemove: (index: number) => void
  onAdd: () => void
}) {
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)

  return (
    <div className="flex h-full flex-col">
      <p className="border-b px-4 py-3 text-xs text-muted-foreground">Drag to reorder. Click a section to edit it.</p>
      <ol className="flex-1 space-y-1 overflow-y-auto p-2">
        {blocks.map((block, index) => {
          const id = String(block.id ?? index)
          const row = block as unknown as BlockRow
          const title = blockSummary(row)
          const variant = blockVariant(row)
          const selected = id === selectedId
          return (
            <li
              key={id}
              draggable
              onDragStart={(event) => {
                setDragIndex(index)
                event.dataTransfer.effectAllowed = 'move'
                event.dataTransfer.setData('text/plain', String(index))
              }}
              onDragOver={(event) => {
                event.preventDefault()
                setOverIndex(index)
              }}
              onDragLeave={() => setOverIndex((current) => (current === index ? null : current))}
              onDrop={(event) => {
                event.preventDefault()
                if (dragIndex !== null && dragIndex !== index) onReorder(dragIndex, index)
                setDragIndex(null)
                setOverIndex(null)
              }}
              onDragEnd={() => {
                setDragIndex(null)
                setOverIndex(null)
              }}
              className={cn(
                'group flex items-center gap-1 rounded-lg border border-transparent pr-1 transition-colors',
                selected ? 'border-primary/40 bg-primary/5' : 'hover:bg-muted',
                dragIndex === index && 'opacity-40',
                overIndex === index && dragIndex !== index && 'border-primary border-dashed',
              )}
            >
              <span aria-hidden="true" className="cursor-grab pl-1 text-muted-foreground/60 active:cursor-grabbing">
                <GripVertical className="size-4" />
              </span>
              <button
                type="button"
                aria-current={selected || undefined}
                onClick={() => onSelect(id)}
                className="flex min-w-0 flex-1 flex-col items-start py-2 text-left focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="flex w-full items-center gap-1.5 text-[13px] font-medium">
                  <span className="text-xs tabular-nums text-muted-foreground">{String(index + 1).padStart(2, '0')}</span>
                  {BLOCKS_BY_SLUG.get(block.blockType)?.label ?? block.blockType}
                  {errorIndexes.has(index) ? <span className="size-1.5 rounded-full bg-danger" aria-label="has errors" /> : null}
                </span>
                <span className="w-full truncate text-xs text-muted-foreground">
                  {title ?? 'No heading yet'}
                  {variant ? ` · ${variant}` : ''}
                </span>
              </button>
              <span className="flex opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                <IconButton label="Duplicate section" onClick={() => onDuplicate(index)}>
                  <Copy aria-hidden="true" />
                </IconButton>
                <IconButton label="Delete section" tone="danger" onClick={() => onRemove(index)}>
                  <Trash2 aria-hidden="true" />
                </IconButton>
              </span>
            </li>
          )
        })}
      </ol>
      <div className="border-t p-3">
        <button
          type="button"
          onClick={onAdd}
          className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed text-[13px] font-medium text-muted-foreground hover:border-primary hover:text-primary"
        >
          <Plus aria-hidden="true" className="size-4" /> Add section
        </button>
      </div>
    </div>
  )
}
