'use client'

import { ArrowDown, ArrowUp, Copy, LayoutTemplate, Plus, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { RenderBlocks, type PageBlock } from '@/features/page-builder/render-blocks'

import { BLOCKS_BY_SLUG } from '../lib/schema'
import { Frame } from './frame'

export type Device = 'desktop' | 'tablet' | 'mobile'

/** Width the page is rendered at. Narrower canvases are scaled down, so breakpoints match real devices. */
export const DEVICE_WIDTH: Record<Device, number> = {
  desktop: 1280,
  tablet: 768,
  mobile: 390,
}
const DEVICE_NAME: Record<Device, string> = {
  desktop: 'Desktop',
  tablet: 'Tablet',
  mobile: 'Mobile',
}

// Fixed colours: page sections redefine the design tokens, editor chrome must not change with them.
const ACCENT = '#2563eb'

function ToolbarButton({
  label,
  onClick,
  children,
  danger,
}: {
  label: string
  onClick: () => void
  children: ReactNode
  danger?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      data-builder-ui=""
      onClick={(event) => {
        event.stopPropagation()
        onClick()
      }}
      className={`inline-flex size-7 items-center justify-center rounded-md text-[#334155] transition-colors hover:bg-[#f1f5f9] ${danger ? 'hover:bg-[#fef2f2] hover:text-[#dc2626]' : 'hover:text-[#0f172a]'} [&_svg]:size-4`}
    >
      {children}
    </button>
  )
}

function InsertButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <div
      data-builder-ui=""
      className="pointer-events-none absolute inset-x-0 -bottom-3.5 z-30 flex justify-center opacity-0 transition-opacity group-hover/block:opacity-100 focus-within:opacity-100"
    >
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          onClick()
        }}
        className="pointer-events-auto inline-flex h-7 items-center gap-1 rounded-full px-3 text-xs font-medium text-white shadow-md"
        style={{ backgroundColor: ACCENT }}
      >
        <Plus aria-hidden="true" className="size-3.5" /> {label}
      </button>
    </div>
  )
}

export interface CanvasProps {
  device: Device
  blocks: PageBlock[]
  selectedId: string | null
  /** Changes when the editor wants a section scrolled into view (selection from layers, insert…). */
  scrollTarget: { id: string; nonce: number } | null
  header: ReactNode
  footer: ReactNode
  onSelect: (id: string | null) => void
  onMove: (index: number, direction: -1 | 1) => void
  onDuplicate: (index: number) => void
  onRemove: (index: number) => void
  onInsert: (index: number) => void
  onDocument?: (doc: Document | null) => void
  emptyState: ReactNode
}

export function Canvas({
  device,
  blocks,
  selectedId,
  scrollTarget,
  header,
  footer,
  onSelect,
  onMove,
  onDuplicate,
  onRemove,
  onInsert,
  onDocument,
  emptyState,
}: CanvasProps) {
  const sectionRefs = useRef(new Map<string, HTMLElement>())

  useEffect(() => {
    if (!scrollTarget) return
    sectionRefs.current.get(scrollTarget.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [scrollTarget])

  const stage = useRef<HTMLDivElement>(null)
  const [space, setSpace] = useState({ width: 0, height: 0 })
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry)
        setSpace({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Desktop uses the full canvas when it is wide enough; otherwise every device renders at its
  // real width and is scaled to fit.
  const target = DEVICE_WIDTH[device]
  const width = device === 'desktop' && space.width >= target ? space.width : target
  const scale = space.width ? Math.min(1, space.width / width) : 1
  const height = scale ? space.height / scale : space.height

  return (
    <div className="relative flex h-full flex-col overflow-hidden px-6 pt-4">
      <div ref={stage} className="relative flex min-h-0 flex-1 justify-center">
        <div
          className="absolute top-0 overflow-hidden rounded-t-xl border border-b-0 bg-background shadow-[0_8px_40px_-12px_rgb(15_23_42/0.25)]"
          style={{
            width,
            height,
            left: Math.max(0, (space.width - width * scale) / 2),
            transform: scale < 1 ? `scale(${scale})` : undefined,
            transformOrigin: 'top left',
            visibility: space.width ? 'visible' : 'hidden',
          }}
        >
          <Frame
            title="Page canvas"
            className="block h-full w-full"
            onDocument={(doc) => {
              onDocument?.(doc)
              if (!doc) return
              // Links and forms must not navigate away from the editor.
              doc.addEventListener(
                'click',
                (event) => {
                  const target = event.target as HTMLElement | null
                  if (target?.closest('a')) event.preventDefault()
                },
                true,
              )
              doc.addEventListener('submit', (event) => event.preventDefault(), true)
            }}
          >
            {/* Header and footer are shown for context only; edit them under Site settings in the admin. */}
            <div className="pointer-events-none select-none [&_header]:static" aria-hidden="true">
              {header}
            </div>
            <main
              className="flex-1"
              onClick={(event) => {
                if (event.target === event.currentTarget) onSelect(null)
              }}
            >
              {blocks.length === 0 ? emptyState : null}
              {blocks.map((block, index) => {
                const id = String(block.id ?? index)
                const selected = id === selectedId
                const name = BLOCKS_BY_SLUG.get(block.blockType)?.label ?? block.blockType
                return (
                  <div
                    key={id}
                    ref={(element) => {
                      if (element) sectionRefs.current.set(id, element)
                      else sectionRefs.current.delete(id)
                    }}
                    data-section-id={id}
                    className="group/block relative cursor-pointer scroll-mt-4"
                    onClick={(event) => {
                      if ((event.target as HTMLElement).closest('[data-builder-ui]')) return
                      onSelect(id)
                    }}
                  >
                    <RenderBlocks blocks={[block]} priorityFirst={index === 0} />
                    {/* Hover / selection outline */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 z-20 transition-shadow ${selected ? '' : 'group-hover/block:shadow-[inset_0_0_0_2px_rgb(37_99_235/0.45)]'}`}
                      style={selected ? { boxShadow: `inset 0 0 0 2px ${ACCENT}` } : undefined}
                    />
                    {/* Section name */}
                    <span
                      data-builder-ui=""
                      className={`pointer-events-none absolute top-2 left-2 z-30 rounded-md px-2 py-1 text-xs font-medium shadow-sm transition-opacity ${selected ? 'opacity-100' : 'opacity-0 group-hover/block:opacity-100'}`}
                      style={
                        selected
                          ? { backgroundColor: ACCENT, color: '#fff' }
                          : { backgroundColor: '#fff', color: '#0f172a' }
                      }
                    >
                      {name}
                    </span>
                    {selected ? (
                      <div
                        data-builder-ui=""
                        role="toolbar"
                        aria-label={`${name} section actions`}
                        className="absolute top-2 right-2 z-30 flex items-center gap-0.5 rounded-lg border border-[#e2e8f0] bg-white p-0.5 shadow-md"
                      >
                        <ToolbarButton label="Move up" onClick={() => onMove(index, -1)}>
                          <ArrowUp aria-hidden="true" />
                        </ToolbarButton>
                        <ToolbarButton label="Move down" onClick={() => onMove(index, 1)}>
                          <ArrowDown aria-hidden="true" />
                        </ToolbarButton>
                        <ToolbarButton label="Duplicate" onClick={() => onDuplicate(index)}>
                          <Copy aria-hidden="true" />
                        </ToolbarButton>
                        <ToolbarButton label="Delete" danger onClick={() => onRemove(index)}>
                          <Trash2 aria-hidden="true" />
                        </ToolbarButton>
                      </div>
                    ) : null}
                    <InsertButton label="Add section" onClick={() => onInsert(index + 1)} />
                  </div>
                )
              })}
            </main>
            <div className="pointer-events-none select-none" aria-hidden="true">
              {footer}
            </div>
          </Frame>
        </div>
      </div>
      <p className="pointer-events-none absolute bottom-2 left-8 z-10 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#475569] shadow-sm">
        {DEVICE_NAME[device]} · {Math.round(width)} px
        {scale < 1 ? ` · ${Math.round(scale * 100)}%` : ''}
      </p>
    </div>
  )
}

export function CanvasEmptyState({ onAdd, onTemplates }: { onAdd: () => void; onTemplates: () => void }) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center p-8">
      <div className="max-w-md rounded-2xl border-2 border-dashed border-[#cbd5e1] bg-white/60 p-10 text-center">
        <span
          className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl text-white"
          style={{ backgroundColor: ACCENT }}
        >
          <LayoutTemplate aria-hidden="true" className="size-6" />
        </span>
        <h2 className="text-xl font-semibold text-[#0f172a]">Start building this page</h2>
        <p className="mt-2 text-sm text-[#475569]">
          Add designed sections one by one, or start from a ready-made page template.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex h-10 items-center gap-1.5 rounded-md px-4 text-sm font-medium text-white"
            style={{ backgroundColor: ACCENT }}
          >
            <Plus aria-hidden="true" className="size-4" /> Add a section
          </button>
          <button
            type="button"
            onClick={onTemplates}
            className="inline-flex h-10 items-center rounded-md border border-[#cbd5e1] bg-white px-4 text-sm font-medium text-[#0f172a]"
          >
            Use a template
          </button>
        </div>
      </div>
    </div>
  )
}
