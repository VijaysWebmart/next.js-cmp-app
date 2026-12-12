'use client'

import {
  Bold,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Strikethrough,
  Underline,
  Unlink,
} from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

import { Button, Input } from '@/components/ui'
import { cn } from '@/lib/cn'

import { useBuilder } from '../context'
import { htmlToLexical, lexicalToHtml } from '../lib/lexical-html'
import { FieldShell } from './controls'

type Command = 'bold' | 'italic' | 'underline' | 'strikeThrough' | 'insertUnorderedList' | 'insertOrderedList'

const BLOCK_FORMATS = [
  { value: 'p', label: 'Paragraph' },
  { value: 'h2', label: 'Heading 2' },
  { value: 'h3', label: 'Heading 3' },
  { value: 'h4', label: 'Heading 4' },
  { value: 'blockquote', label: 'Quote' },
]

function ToolButton({
  label,
  active,
  onRun,
  children,
}: {
  label: string
  active?: boolean
  onRun: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      // Keep the text selection in the editor while clicking the toolbar.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onRun}
      className={cn(
        'inline-flex size-7 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-3.5',
        active && 'bg-muted text-foreground',
      )}
    >
      {children}
    </button>
  )
}

/** WYSIWYG editor for Lexical rich-text fields (stores Payload-compatible Lexical JSON). */
export function RichTextField({
  label,
  required,
  description,
  error,
  value,
  onChange,
}: {
  label: string
  required?: boolean
  description?: string
  error?: string
  value: unknown
  onChange: (value: unknown) => void
}) {
  const { pages } = useBuilder()
  const editor = useRef<HTMLDivElement>(null)
  const lastEmitted = useRef<string | null>(null)
  const savedRange = useRef<Range | null>(null)
  const [active, setActive] = useState<Record<string, boolean>>({})
  const [block, setBlock] = useState('p')
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [linkPage, setLinkPage] = useState('')
  const labelId = useId()

  // Load external value (initial, undo/redo, another section) unless it is what we just emitted.
  useEffect(() => {
    const el = editor.current
    if (!el) return
    const serialized = JSON.stringify(value ?? null)
    if (serialized === lastEmitted.current) return
    el.innerHTML = lexicalToHtml(value)
    lastEmitted.current = serialized
  }, [value])

  useEffect(() => {
    const update = () => {
      const el = editor.current
      const selection = document.getSelection()
      if (!el || !selection?.anchorNode || !el.contains(selection.anchorNode)) return
      setActive({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        strikeThrough: document.queryCommandState('strikeThrough'),
        insertUnorderedList: document.queryCommandState('insertUnorderedList'),
        insertOrderedList: document.queryCommandState('insertOrderedList'),
      })
      const blockValue = String(document.queryCommandValue('formatBlock') || 'p').toLowerCase()
      setBlock(BLOCK_FORMATS.some((format) => format.value === blockValue) ? blockValue : 'p')
    }
    document.addEventListener('selectionchange', update)
    return () => document.removeEventListener('selectionchange', update)
  }, [])

  const emit = () => {
    const el = editor.current
    if (!el) return
    const next = htmlToLexical(el)
    lastEmitted.current = JSON.stringify(next)
    onChange(next)
  }

  const run = (command: Command | 'formatBlock', argument?: string) => {
    editor.current?.focus()
    document.execCommand('styleWithCSS', false, 'false')
    document.execCommand(command, false, argument)
    emit()
  }

  const openLink = () => {
    const selection = document.getSelection()
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return
    savedRange.current = selection.getRangeAt(0).cloneRange()
    const anchor = selection.anchorNode?.parentElement?.closest('a')
    setLinkUrl(anchor?.dataset.linkType === 'internal' ? '' : (anchor?.getAttribute('href') ?? ''))
    setLinkPage(anchor?.dataset.linkType === 'internal' ? (anchor.dataset.docId ?? '') : '')
    setLinkOpen(true)
  }

  const applyLink = () => {
    const el = editor.current
    const range = savedRange.current
    if (!el || !range) return
    el.focus()
    const selection = document.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
    const marker = `#builder-link-${Date.now()}`
    document.execCommand('createLink', false, marker)
    el.querySelectorAll<HTMLAnchorElement>(`a[href="${marker}"]`).forEach((anchor) => {
      const page = pages.find((item) => String(item.id) === linkPage)
      if (page) {
        anchor.setAttribute('href', page.slug === 'home' ? '/' : `/${page.slug}`)
        anchor.dataset.linkType = 'internal'
        anchor.dataset.relation = 'pages'
        anchor.dataset.docId = String(page.id)
      } else {
        anchor.setAttribute('href', linkUrl.trim())
        delete anchor.dataset.linkType
        delete anchor.dataset.docId
      }
    })
    setLinkOpen(false)
    emit()
  }

  return (
    <FieldShell label={<span id={labelId}>{label}</span>} required={required} description={description} error={error}>
      <div
        className={cn(
          'overflow-hidden rounded-md border border-input bg-surface shadow-xs focus-within:outline-2 focus-within:outline-ring',
          error && 'border-danger',
        )}
      >
        <div role="toolbar" aria-label={`${label} formatting`} className="flex flex-wrap items-center gap-0.5 border-b bg-muted/40 p-1">
          <select
            aria-label="Text style"
            value={block}
            onMouseDown={() => {
              const selection = document.getSelection()
              if (selection?.rangeCount) savedRange.current = selection.getRangeAt(0).cloneRange()
            }}
            onChange={(event) => {
              const range = savedRange.current
              if (range) {
                editor.current?.focus()
                document.getSelection()?.removeAllRanges()
                document.getSelection()?.addRange(range)
              }
              setBlock(event.target.value)
              run('formatBlock', `<${event.target.value}>`)
            }}
            className="h-7 rounded border-0 bg-transparent px-1.5 text-xs font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            {BLOCK_FORMATS.map((format) => (
              <option key={format.value} value={format.value}>
                {format.label}
              </option>
            ))}
          </select>
          <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-border" />
          <ToolButton label="Bold (Ctrl+B)" active={active.bold} onRun={() => run('bold')}>
            <Bold aria-hidden="true" />
          </ToolButton>
          <ToolButton label="Italic (Ctrl+I)" active={active.italic} onRun={() => run('italic')}>
            <Italic aria-hidden="true" />
          </ToolButton>
          <ToolButton label="Underline (Ctrl+U)" active={active.underline} onRun={() => run('underline')}>
            <Underline aria-hidden="true" />
          </ToolButton>
          <ToolButton label="Strikethrough" active={active.strikeThrough} onRun={() => run('strikeThrough')}>
            <Strikethrough aria-hidden="true" />
          </ToolButton>
          <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-border" />
          <ToolButton label="Bulleted list" active={active.insertUnorderedList} onRun={() => run('insertUnorderedList')}>
            <List aria-hidden="true" />
          </ToolButton>
          <ToolButton label="Numbered list" active={active.insertOrderedList} onRun={() => run('insertOrderedList')}>
            <ListOrdered aria-hidden="true" />
          </ToolButton>
          <ToolButton label="Quote" active={block === 'blockquote'} onRun={() => run('formatBlock', '<blockquote>')}>
            <Quote aria-hidden="true" />
          </ToolButton>
          <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-border" />
          <ToolButton label="Add link (select text first)" onRun={openLink}>
            <Link2 aria-hidden="true" />
          </ToolButton>
          <ToolButton
            label="Remove link"
            onRun={() => {
              document.execCommand('unlink')
              emit()
            }}
          >
            <Unlink aria-hidden="true" />
          </ToolButton>
        </div>
        {linkOpen ? (
          <div className="space-y-2 border-b bg-muted/30 p-2">
            <select
              aria-label="Link to a page"
              value={linkPage}
              onChange={(event) => setLinkPage(event.target.value)}
              className="h-8 w-full rounded border border-input bg-surface px-2 text-xs"
            >
              <option value="">Link to a URL…</option>
              {pages.map((page) => (
                <option key={page.id} value={page.id}>
                  Page: {page.title}
                </option>
              ))}
            </select>
            {!linkPage ? (
              <Input
                aria-label="URL"
                placeholder="https://… , /contact or mailto:"
                value={linkUrl}
                onChange={(event) => setLinkUrl(event.target.value)}
                className="h-8 text-xs"
                autoFocus
              />
            ) : null}
            <div className="flex justify-end gap-1">
              <Button type="button" size="sm" variant="ghost" onClick={() => setLinkOpen(false)}>
                Cancel
              </Button>
              <Button type="button" size="sm" onClick={applyLink} disabled={!linkPage && !/^(\/|#|https?:\/\/|mailto:|tel:)/i.test(linkUrl.trim())}>
                Apply link
              </Button>
            </div>
          </div>
        ) : null}
        <div
          ref={editor}
          role="textbox"
          aria-multiline="true"
          aria-labelledby={labelId}
          contentEditable
          suppressContentEditableWarning
          onInput={emit}
          onPaste={(event) => {
            // Paste as plain text so foreign styles never end up in the content.
            event.preventDefault()
            document.execCommand('insertText', false, event.clipboardData.getData('text/plain'))
          }}
          onClick={(event) => {
            if ((event.target as HTMLElement).closest('a')) event.preventDefault()
          }}
          className="prose prose-sm max-h-80 min-h-28 max-w-none overflow-y-auto px-3 py-2 text-sm focus:outline-none [&_a]:text-primary [&_a]:underline"
        />
      </div>
    </FieldShell>
  )
}
