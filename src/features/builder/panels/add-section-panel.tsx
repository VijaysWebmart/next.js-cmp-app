'use client'

import { Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'

import type { PageBlock } from '@/features/page-builder/render-blocks'
import { blockLibrary } from '@/features/page-builder/sample/content'
import type { MediaResolver } from '@/features/page-builder/sample/media'

import { BLOCK_GROUPS, BLOCKS, blankBlock } from '../lib/schema'

interface Variation {
  name: string
  create: () => PageBlock
}

/** Section picker: every section type with its designed variations (like theme "patterns"). */
export function AddSectionPanel({ media, onInsert }: { media: MediaResolver; onInsert: (block: PageBlock) => void }) {
  const [query, setQuery] = useState('')

  const variations = useMemo(() => {
    const map = new Map<string, Variation[]>()
    for (const entry of blockLibrary(media)) {
      const list = map.get(entry.block.blockType) ?? []
      list.push({ name: entry.variant, create: () => structuredClone(entry.block) })
      map.set(entry.block.blockType, list)
    }
    return map
  }, [media])

  const term = query.trim().toLowerCase()
  const matches = BLOCKS.filter(
    (block) =>
      !term ||
      block.label.toLowerCase().includes(term) ||
      block.group.toLowerCase().includes(term) ||
      (block.description ?? '').toLowerCase().includes(term) ||
      (variations.get(block.slug) ?? []).some((variation) => variation.name.toLowerCase().includes(term)),
  )

  return (
    <div className="flex h-full flex-col">
      <div className="border-b p-3">
        <div className="relative">
          <Search aria-hidden="true" className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            aria-label="Search sections"
            placeholder="Search sections…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-9 w-full rounded-md border border-input bg-surface pr-3 pl-8 text-sm focus-visible:outline-2 focus-visible:outline-ring"
            autoFocus
          />
        </div>
      </div>
      <div className="flex-1 space-y-6 overflow-y-auto p-3">
        {matches.length === 0 ? <p className="p-4 text-center text-sm text-muted-foreground">No sections match “{query}”.</p> : null}
        {BLOCK_GROUPS.map((group) => {
          const blocks = matches.filter((block) => block.group === group)
          if (!blocks.length) return null
          return (
            <section key={group} aria-label={group}>
              <h3 className="mb-2 px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{group}</h3>
              <ul className="space-y-3">
                {blocks.map((block) => {
                  const options: Variation[] = [
                    ...(variations.get(block.slug) ?? []),
                    { name: 'Blank', create: () => blankBlock(block.slug) as unknown as PageBlock },
                  ]
                  const first = options[0] as Variation
                  return (
                    <li key={block.slug} className="overflow-hidden rounded-xl border bg-surface transition-shadow hover:shadow-md">
                      <button
                        type="button"
                        onClick={() => onInsert(first.create())}
                        className="group block w-full text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                      >
                        {block.thumbnail ? (
                          // eslint-disable-next-line @next/next/no-img-element -- static SVG wireframe
                          <img src={block.thumbnail} alt="" className="aspect-[3/2] w-full bg-muted object-cover" />
                        ) : null}
                        <span className="flex items-center justify-between gap-2 px-3 pt-2.5">
                          <span className="text-sm font-semibold">{block.label}</span>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                            <Plus aria-hidden="true" className="size-3.5" /> Add
                          </span>
                        </span>
                        {block.description ? <span className="block px-3 text-xs text-muted-foreground">{block.description}</span> : null}
                      </button>
                      <div role="group" className="flex flex-wrap gap-1 px-3 pt-2 pb-3" aria-label={`${block.label} styles`}>
                        {options.map((option) => (
                          <button
                            key={option.name}
                            type="button"
                            onClick={() => onInsert(option.create())}
                            className="rounded-full border px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            {option.name}
                          </button>
                        ))}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
