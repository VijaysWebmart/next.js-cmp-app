'use client'

import {
  ArrowLeft,
  Check,
  ChevronDown,
  CircleAlert,
  Eye,
  FileText,
  Globe,
  Keyboard,
  Layers,
  LayoutTemplate,
  Monitor,
  Plus,
  Redo2,
  Save,
  Smartphone,
  Tablet,
  Undo2,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { Button, Dialog, Input } from '@/components/ui'
import { blockVariant, type BlockRow } from '@/features/page-builder/block-summary'
import type { PageBlock } from '@/features/page-builder/render-blocks'
import type { MediaResolver, SampleImageKey } from '@/features/page-builder/sample/media'
import { getPreviewPath, pagePath } from '@/features/pages/paths'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/cn'
import type { Media, Page } from '@/payload-types'

import { Canvas, CanvasEmptyState, type Device } from './canvas/canvas'
import { BuilderContext, type PageSummary } from './context'
import { IconButton } from './inspector/controls'
import { BlockInspector, PageInspector } from './inspector/inspector'
import { createPage, SaveError, savePage, type SaveMode } from './lib/api'
import { moveItem, type Path, setAt, withFreshIds } from './lib/data'
import { BLOCKS_BY_SLUG } from './lib/schema'
import { type PageDraft, usePageHistory } from './lib/store'
import { AddSectionPanel } from './panels/add-section-panel'
import { LayersPanel } from './panels/layers-panel'
import { TemplatesPanel } from './panels/templates-panel'

type Panel = 'add' | 'layers' | 'templates'
type SaveState = 'idle' | 'saving' | 'error'

const AUTOSAVE_MS = 2000

const PANELS: { id: Panel; label: string; icon: ReactNode }[] = [
  { id: 'add', label: 'Add section', icon: <Plus aria-hidden="true" /> },
  { id: 'layers', label: 'Layers', icon: <Layers aria-hidden="true" /> },
  { id: 'templates', label: 'Page templates', icon: <LayoutTemplate aria-hidden="true" /> },
]

const DEVICES: { id: Device; label: string; icon: ReactNode }[] = [
  { id: 'desktop', label: 'Desktop', icon: <Monitor aria-hidden="true" /> },
  { id: 'tablet', label: 'Tablet (768 px)', icon: <Tablet aria-hidden="true" /> },
  { id: 'mobile', label: 'Mobile (390 px)', icon: <Smartphone aria-hidden="true" /> },
]

const SHORTCUTS: [string, string][] = [
  ['Ctrl + S', 'Save draft'],
  ['Ctrl + Z', 'Undo'],
  ['Ctrl + Shift + Z / Ctrl + Y', 'Redo'],
  ['Ctrl + D', 'Duplicate selected section'],
  ['Delete', 'Delete selected section'],
  ['Alt + ↑ / ↓', 'Move selected section'],
  ['Esc', 'Close panel / deselect'],
]

export interface BuilderAppProps {
  page: Page
  pages: PageSummary[]
  /** A published version exists (the page is live). */
  isLive: boolean
  siteName: string
  sampleMedia: Partial<Record<SampleImageKey, Media>>
  header: ReactNode
  footer: ReactNode
}

function toDraft(page: Page): PageDraft {
  return {
    title: page.title ?? '',
    slug: page.slug ?? '',
    meta: page.meta ?? {},
    layout: page.layout ?? [],
  }
}

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  return Boolean(el?.closest('input, textarea, select, [contenteditable="true"]'))
}

export function BuilderApp({ page, pages, isLive: initiallyLive, siteName, sampleMedia, header, footer }: BuilderAppProps) {
  const { toast } = useToast()
  const initial = useMemo(() => toDraft(page), [page])
  const { draft, edit, undo, redo, canUndo, canRedo } = usePageHistory(initial)

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [insertIndex, setInsertIndex] = useState<number | null>(null)
  const [device, setDevice] = useState<Device>('desktop')
  const [scrollTarget, setScrollTarget] = useState<{ id: string; nonce: number } | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [shortcutsOpen, setShortcutsOpen] = useState(false)

  // Saving
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(initial))
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [savingMode, setSavingMode] = useState<SaveMode | null>(null)
  const [isLive, setIsLive] = useState(initiallyLive)
  const [latestPublished, setLatestPublished] = useState(page._status === 'published')
  const draftJson = useMemo(() => JSON.stringify(draft), [draft])
  const dirty = draftJson !== savedJson
  const draftRef = useRef(draft)
  useEffect(() => {
    draftRef.current = draft
  }, [draft])
  /** Draft that failed to save; autosave waits until it changes. */
  const [failedJson, setFailedJson] = useState<string | null>(null)
  const router = useRouter()
  const inFlight = useRef<Promise<boolean> | null>(null)

  const layout = draft.layout
  const selectedIndex = layout.findIndex((block, index) => String(block.id ?? index) === selectedId)
  const selected = selectedIndex >= 0 ? layout[selectedIndex] : undefined

  const media: MediaResolver = useCallback((key) => (sampleMedia[key] ?? null) as unknown as Media, [sampleMedia])

  const select = useCallback((id: string | null, scroll = false) => {
    setSelectedId(id)
    if (id && scroll) setScrollTarget({ id, nonce: Date.now() })
  }, [])

  // ------------------------------------------------------------------ Save / publish

  const save = useCallback(
    async (mode: SaveMode): Promise<boolean> => {
      if (inFlight.current) await inFlight.current
      const snapshot = draftRef.current
      const json = JSON.stringify(snapshot)
      setSaveState('saving')
      setSavingMode(mode)
      const run = (async () => {
        try {
          const doc = await savePage(page.id, snapshot, mode)
          setSavedJson(json)
          setFailedJson(null)
          setErrors({})
          setSaveState('idle')
          if (mode === 'publish') {
            setIsLive(true)
            setLatestPublished(true)
            toast({ title: 'Published', description: `“${snapshot.title}” is live.`, tone: 'success' })
          } else {
            setLatestPublished(false)
            if (mode === 'draft') toast({ title: 'Draft saved', tone: 'success', duration: 2500 })
          }
          // The slug hook may normalise the slug; keep the editor in sync.
          if (doc.slug && doc.slug !== snapshot.slug) edit((current) => ({ ...current, slug: doc.slug }), 'slug')
          return true
        } catch (error) {
          setSaveState('error')
          setFailedJson(json)
          const fieldErrors = error instanceof SaveError ? error.fieldErrors : []
          const map = Object.fromEntries(fieldErrors.map((item) => [item.path, item.message]))
          setErrors(map)
          const firstBlock = fieldErrors.map((item) => /^layout\.(\d+)\./.exec(item.path)?.[1]).find(Boolean)
          if (firstBlock !== undefined) {
            const block = draftRef.current.layout[Number(firstBlock)]
            if (block) select(String(block.id ?? firstBlock), true)
          } else if (fieldErrors.length) {
            select(null)
          }
          toast({
            title: mode === 'publish' ? 'Could not publish' : 'Could not save',
            description: fieldErrors.length
              ? `Fix ${fieldErrors.length} highlighted field${fieldErrors.length === 1 ? '' : 's'} and try again.`
              : error instanceof Error
                ? error.message
                : 'Please try again.',
            tone: 'danger',
            duration: 7000,
          })
          return false
        } finally {
          setSavingMode(null)
        }
      })()
      inFlight.current = run
      const result = await run
      inFlight.current = null
      return result
    },
    [page.id, edit, select, toast],
  )

  // Autosave drafts a moment after the last change.
  useEffect(() => {
    if (!dirty || draftJson === failedJson) return
    const timer = window.setTimeout(() => void save('autosave'), AUTOSAVE_MS)
    return () => window.clearTimeout(timer)
  }, [draftJson, dirty, failedJson, save])

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const flush = useCallback(async () => (dirty ? save('autosave') : true), [dirty, save])

  // ------------------------------------------------------------------ Section operations

  const updateLayout = useCallback(
    (recipe: (layout: PageBlock[]) => PageBlock[], key?: string) => edit((current) => ({ ...current, layout: recipe(current.layout) }), key),
    [edit],
  )

  const insert = useCallback(
    (block: PageBlock) => {
      const fresh = withFreshIds(block)
      const at = insertIndex ?? (selectedIndex >= 0 ? selectedIndex + 1 : layout.length)
      updateLayout((current) => [...current.slice(0, at), fresh, ...current.slice(at)])
      setPanel(null)
      setInsertIndex(null)
      select(String(fresh.id), true)
    },
    [insertIndex, selectedIndex, layout.length, updateLayout, select],
  )

  const duplicate = useCallback(
    (index: number) => {
      const source = layout[index]
      if (!source) return
      const copy = withFreshIds(source)
      updateLayout((current) => [...current.slice(0, index + 1), copy, ...current.slice(index + 1)])
      select(String(copy.id), true)
    },
    [layout, updateLayout, select],
  )

  const remove = useCallback(
    (index: number) => {
      const block = layout[index]
      if (!block) return
      updateLayout((current) => current.filter((_, i) => i !== index))
      if (String(block.id) === selectedId) select(null)
      toast({ title: `${BLOCKS_BY_SLUG.get(block.blockType)?.label ?? 'Section'} deleted`, description: 'Press Ctrl+Z to undo.', duration: 4000 })
    },
    [layout, selectedId, updateLayout, select, toast],
  )

  const move = useCallback(
    (index: number, direction: -1 | 1) => {
      updateLayout((current) => moveItem(current, index, index + direction))
      const block = layout[index]
      if (block) select(String(block.id), true)
    },
    [layout, updateLayout, select],
  )

  const changeField = useCallback(
    (path: Path, value: unknown, key?: string) => {
      if (selectedIndex < 0) return
      const blockKey = String(layout[selectedIndex]?.id ?? selectedIndex)
      updateLayout((current) => setAt(current, [selectedIndex, ...path], value), `${blockKey}.${key ?? path.join('.')}`)
      const errorPath = `layout.${selectedIndex}.${path.join('.')}`
      setErrors((current) => {
        if (!(errorPath in current)) return current
        const next = { ...current }
        delete next[errorPath]
        return next
      })
    },
    [selectedIndex, layout, updateLayout],
  )

  const openAdd = useCallback((index?: number) => {
    setInsertIndex(index ?? null)
    setPanel('add')
  }, [])

  // ------------------------------------------------------------------ Keyboard

  const handleKey = useCallback(
    (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey
      const key = event.key.toLowerCase()
      if (mod && key === 's') {
        event.preventDefault()
        void save('draft')
        return
      }
      if (isTyping(event.target)) return
      if (mod && key === 'z') {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
      } else if (mod && key === 'y') {
        event.preventDefault()
        redo()
      } else if (mod && key === 'd' && selectedIndex >= 0) {
        event.preventDefault()
        duplicate(selectedIndex)
      } else if ((key === 'delete' || key === 'backspace') && selectedIndex >= 0) {
        event.preventDefault()
        remove(selectedIndex)
      } else if (event.altKey && (key === 'arrowup' || key === 'arrowdown') && selectedIndex >= 0) {
        event.preventDefault()
        move(selectedIndex, key === 'arrowup' ? -1 : 1)
      } else if (key === 'escape') {
        if (panel) setPanel(null)
        else select(null)
      }
    },
    [save, undo, redo, duplicate, remove, move, selectedIndex, panel, select],
  )

  const keyRef = useRef(handleKey)
  useEffect(() => {
    keyRef.current = handleKey
  }, [handleKey])
  useEffect(() => {
    const listener = (event: KeyboardEvent) => keyRef.current(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])
  const onFrameDocument = useCallback((doc: Document | null) => {
    doc?.addEventListener('keydown', (event) => keyRef.current(event))
  }, [])

  // ------------------------------------------------------------------ Derived UI

  const errorIndexes = useMemo(
    () => new Set(Object.keys(errors).map((path) => Number(/^layout\.(\d+)\./.exec(path)?.[1])).filter((n) => !Number.isNaN(n))),
    [errors],
  )

  const status: { label: string; tone: 'muted' | 'warning' | 'success' | 'danger' } =
    saveState === 'saving'
      ? { label: savingMode === 'publish' ? 'Publishing…' : 'Saving…', tone: 'muted' }
      : saveState === 'error'
        ? { label: 'Not saved', tone: 'danger' }
        : dirty
          ? { label: 'Unsaved changes', tone: 'muted' }
          : latestPublished
            ? { label: 'Published', tone: 'success' }
            : isLive
              ? { label: 'Draft saved · not live yet', tone: 'warning' }
              : { label: 'Draft · never published', tone: 'warning' }

  const publishDisabled = saveState === 'saving' || (!dirty && latestPublished)
  const editingLabel = selected
    ? [BLOCKS_BY_SLUG.get(selected.blockType)?.label, blockVariant(selected as unknown as BlockRow)].filter(Boolean).join(' · ')
    : null

  return (
    <BuilderContext.Provider value={{ pages, errors }}>
      <div className="flex h-dvh flex-col bg-[#f1f5f9] text-foreground">
        {/* ------------------------------------------------------------ Top bar */}
        <header className="z-30 grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-4 border-b bg-surface px-3">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href="/admin/collections/pages"
              aria-label="Back to all pages"
              title="Back to all pages"
              onClick={async (event) => {
                if (!dirty) return
                event.preventDefault()
                if (await flush()) router.push('/admin/collections/pages')
              }}
              className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ArrowLeft aria-hidden="true" className="size-5" />
            </Link>
            <div className="min-w-0 border-r pr-3">
              <p className="truncate text-sm font-semibold">{siteName}</p>
              <p className="truncate text-xs text-muted-foreground">{editingLabel ? `Editing: ${editingLabel}` : `Editing page: ${draft.title || 'Untitled'}`}</p>
            </div>
            <PageSwitcher current={page.id} title={draft.title} pages={pages} onBeforeNavigate={flush} />
          </div>

          <div role="group" aria-label="Preview size" className="flex rounded-lg bg-muted p-1">
            {DEVICES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                title={item.label}
                aria-pressed={device === item.id}
                onClick={() => setDevice(item.id)}
                className={cn(
                  'inline-flex h-8 w-10 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-4',
                  device === item.id && 'bg-surface text-foreground shadow-sm',
                )}
              >
                {item.icon}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-end gap-1.5">
            <IconButton label="Undo (Ctrl+Z)" onClick={undo} disabled={!canUndo}>
              <Undo2 aria-hidden="true" />
            </IconButton>
            <IconButton label="Redo (Ctrl+Shift+Z)" onClick={redo} disabled={!canRedo}>
              <Redo2 aria-hidden="true" />
            </IconButton>
            <span
              role="status"
              className={cn(
                'mx-1 hidden items-center gap-1.5 text-xs whitespace-nowrap xl:inline-flex',
                status.tone === 'success' && 'text-success',
                status.tone === 'warning' && 'text-warning',
                status.tone === 'danger' && 'text-danger',
                status.tone === 'muted' && 'text-muted-foreground',
              )}
            >
              {status.tone === 'success' ? <Check aria-hidden="true" className="size-3.5" /> : null}
              {status.tone === 'danger' ? <CircleAlert aria-hidden="true" className="size-3.5" /> : null}
              {status.label}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={async () => {
                const tab = window.open('about:blank', '_blank')
                await flush()
                if (tab) tab.location.href = getPreviewPath(pagePath(draftRef.current.slug))
              }}
            >
              <Eye aria-hidden="true" /> Preview
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => void save('draft')} loading={savingMode === 'draft'} disabled={saveState === 'saving'}>
              <Save aria-hidden="true" /> Save
            </Button>
            <Button type="button" size="sm" onClick={() => void save('publish')} loading={savingMode === 'publish'} disabled={publishDisabled}>
              <Globe aria-hidden="true" /> {!dirty && latestPublished ? 'Published' : isLive ? 'Publish changes' : 'Publish'}
            </Button>
          </div>
        </header>

        <div className="relative flex min-h-0 flex-1">
          {/* ------------------------------------------------------------ Left rail */}
          <nav aria-label="Builder tools" className="z-20 flex w-14 shrink-0 flex-col items-center gap-1 border-r bg-surface py-3">
            {PANELS.map((item) => (
              <IconButton
                key={item.id}
                label={item.label}
                pressed={panel === item.id}
                onClick={() => {
                  setInsertIndex(null)
                  setPanel((current) => (current === item.id ? null : item.id))
                }}
                className="size-10 [&_svg]:size-5"
              >
                {item.icon}
              </IconButton>
            ))}
            <div className="flex-1" />
            <IconButton label="Keyboard shortcuts" onClick={() => setShortcutsOpen(true)} className="size-10 [&_svg]:size-5">
              <Keyboard aria-hidden="true" />
            </IconButton>
          </nav>

          {/* ------------------------------------------------------------ Left panel (overlays canvas) */}
          {panel ? (
            <aside
              aria-label={PANELS.find((item) => item.id === panel)?.label}
              className="absolute top-0 bottom-0 left-14 z-20 flex w-80 flex-col border-r bg-surface shadow-xl"
            >
              <div className="flex h-12 shrink-0 items-center justify-between border-b pr-2 pl-4">
                <h2 className="text-sm font-semibold">
                  {panel === 'add' && insertIndex !== null ? `Add section at position ${insertIndex + 1}` : PANELS.find((item) => item.id === panel)?.label}
                </h2>
                <IconButton label="Close panel" onClick={() => setPanel(null)}>
                  <X aria-hidden="true" />
                </IconButton>
              </div>
              <div className="min-h-0 flex-1">
                {panel === 'add' ? <AddSectionPanel media={media} onInsert={insert} /> : null}
                {panel === 'layers' ? (
                  <LayersPanel
                    blocks={layout}
                    selectedId={selectedId}
                    errorIndexes={errorIndexes}
                    onSelect={(id) => select(id, true)}
                    onReorder={(from, to) => updateLayout((current) => moveItem(current, from, to))}
                    onDuplicate={duplicate}
                    onRemove={remove}
                    onAdd={() => openAdd()}
                  />
                ) : null}
                {panel === 'templates' ? (
                  <TemplatesPanel
                    media={media}
                    onApply={(blocks, name) => {
                      updateLayout(() => blocks.map((block) => withFreshIds(block)))
                      setPanel(null)
                      select(null)
                      toast({ title: `${name} template applied`, description: 'Press Ctrl+Z to undo.', tone: 'success' })
                    }}
                  />
                ) : null}
              </div>
            </aside>
          ) : null}

          {/* ------------------------------------------------------------ Canvas */}
          <section aria-label="Page preview" className="min-w-0 flex-1">
            <Canvas
              device={device}
              blocks={layout}
              selectedId={selectedId}
              scrollTarget={scrollTarget}
              header={header}
              footer={footer}
              onSelect={(id) => {
                select(id)
                if (id) setPanel(null)
              }}
              onMove={move}
              onDuplicate={duplicate}
              onRemove={remove}
              onInsert={(index) => openAdd(index)}
              onDocument={onFrameDocument}
              emptyState={<CanvasEmptyState onAdd={() => openAdd(0)} onTemplates={() => setPanel('templates')} />}
            />
          </section>

          {/* ------------------------------------------------------------ Inspector */}
          <aside aria-label="Inspector" className="z-10 w-[340px] shrink-0 border-l bg-surface">
            {selected ? (
              <BlockInspector
                key={String(selected.id ?? selectedIndex)}
                block={selected}
                index={selectedIndex}
                errors={errors}
                onBack={() => select(null)}
                onChange={changeField}
              />
            ) : (
              <PageInspector page={draft} pageId={page.id} errors={errors} sectionCount={layout.length} onChange={edit} />
            )}
          </aside>
        </div>
      </div>

      <Dialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} title="Keyboard shortcuts">
        <dl className="divide-y text-sm">
          {SHORTCUTS.map(([keys, action]) => (
            <div key={keys} className="flex justify-between gap-4 py-2">
              <dt className="text-muted-foreground">{action}</dt>
              <dd>
                <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">{keys}</kbd>
              </dd>
            </div>
          ))}
        </dl>
      </Dialog>
    </BuilderContext.Provider>
  )
}

// ------------------------------------------------------------------ Page switcher

function PageSwitcher({
  current,
  title,
  pages,
  onBeforeNavigate,
}: {
  current: number
  title: string
  pages: PageSummary[]
  onBeforeNavigate: () => Promise<boolean>
}) {
  const [open, setOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  const go = async (id: number) => {
    if (await onBeforeNavigate()) router.push(`/builder/${id}`)
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((state) => !state)}
        className="inline-flex h-9 max-w-56 items-center gap-1.5 rounded-md px-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        <FileText aria-hidden="true" className="size-4 shrink-0" />
        <span className="truncate">{title || 'Untitled'}</span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
      </button>
      {open ? (
        <div className="absolute top-11 left-0 z-50 w-72 rounded-xl border bg-surface p-1.5 shadow-xl">
          <p className="px-2 pt-1 pb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Pages</p>
          <ul className="max-h-72 overflow-y-auto">
            {pages.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={item.id === current || undefined}
                  onClick={() => (item.id === current ? setOpen(false) : void go(item.id))}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted',
                    item.id === current && 'bg-muted font-medium',
                  )}
                >
                  <span
                    aria-label={item._status === 'published' ? 'Published' : 'Draft'}
                    className={cn('size-1.5 shrink-0 rounded-full', item._status === 'published' ? 'bg-success' : 'bg-warning')}
                  />
                  <span className="min-w-0 flex-1 truncate">{item.title}</span>
                  <span className="truncate text-xs text-muted-foreground">{pagePath(item.slug)}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-1 border-t pt-1.5">
            {creating ? (
              <form
                className="space-y-2 p-1"
                onSubmit={async (event) => {
                  event.preventDefault()
                  if (!newTitle.trim()) return
                  setBusy(true)
                  setError(null)
                  try {
                    const created = await createPage(newTitle.trim())
                    await go(created.id)
                  } catch (cause) {
                    setError(cause instanceof Error ? cause.message : 'Could not create the page.')
                    setBusy(false)
                  }
                }}
              >
                <Input aria-label="New page title" placeholder="Page title, e.g. Contact" value={newTitle} onChange={(event) => setNewTitle(event.target.value)} autoFocus className="h-9" />
                {error ? <p className="text-xs text-danger">{error}</p> : null}
                <div className="flex justify-end gap-1">
                  <Button type="button" size="sm" variant="ghost" onClick={() => setCreating(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" loading={busy} disabled={!newTitle.trim()}>
                    Create page
                  </Button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setCreating(true)}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-primary hover:bg-muted"
              >
                <Plus aria-hidden="true" className="size-4" /> New page
              </button>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
