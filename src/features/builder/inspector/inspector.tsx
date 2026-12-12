'use client'

import { ArrowLeft, ExternalLink } from 'lucide-react'
import { useId, useState } from 'react'

import { Input, Textarea } from '@/components/ui'
import { blockSummary, type BlockRow } from '@/features/page-builder/block-summary'
import type { PageBlock } from '@/features/page-builder/render-blocks'
import { pagePath } from '@/features/pages/paths'
import { slugify } from '@/lib/slugify'
import { cn } from '@/lib/cn'
import type { Media } from '@/payload-types'

import { isRecord, type Path } from '../lib/data'
import { BLOCKS_BY_SLUG } from '../lib/schema'
import type { PageDraft } from '../lib/store'
import { FieldShell, Switch } from './controls'
import { FieldList } from './fields'
import { MediaField } from './media-field'

type Tab = 'content' | 'settings'

export function BlockInspector({
  block,
  index,
  errors,
  onBack,
  onChange,
}: {
  block: PageBlock
  index: number
  errors: Record<string, string>
  onBack: () => void
  onChange: (path: Path, value: unknown, key?: string) => void
}) {
  const [tab, setTab] = useState<Tab>('content')
  const meta = BLOCKS_BY_SLUG.get(block.blockType)
  const data = block as unknown as Record<string, unknown>
  const design = isRecord(data.design) ? data.design : {}
  const prefix = `layout.${index}`
  const hasErrors = (scope: Tab) =>
    Object.keys(errors).some((path) =>
      path.startsWith(`${prefix}.`) && (scope === 'settings') === path.startsWith(`${prefix}.design.`),
    )

  return (
    <div className="flex h-full flex-col">
      <div className="border-b px-4 pt-3 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> Page settings
        </button>
        <h2 className="text-[15px] font-semibold">
          {meta?.label ?? block.blockType}
          <span className="font-normal text-muted-foreground"> · section {index + 1}</span>
        </h2>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {blockSummary(block as unknown as BlockRow) ?? 'Edit content and layout settings'}
        </p>
        <div role="tablist" aria-label="Section editor" className="mt-4 grid grid-cols-2 rounded-lg bg-muted p-0.5">
          {(['content', 'settings'] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={tab === value}
              onClick={() => setTab(value)}
              className={cn(
                'relative h-8 rounded-md text-[13px] font-medium capitalize transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                tab === value ? 'bg-surface text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {value === 'settings' ? 'Design' : 'Content'}
              {hasErrors(value) ? <span aria-label="has errors" className="absolute top-1.5 right-2 size-1.5 rounded-full bg-danger" /> : null}
            </button>
          ))}
        </div>
      </div>
      <div role="tabpanel" className="flex-1 space-y-5 overflow-y-auto px-4 py-5">
        {tab === 'content' ? (
          <FieldList fields={meta?.contentFields ?? []} data={data} siblingData={data} path={[]} errorPrefix={prefix} onChange={onChange} />
        ) : (
          <FieldList
            fields={meta?.designFields ?? []}
            data={data}
            siblingData={design}
            path={['design']}
            errorPrefix={prefix}
            onChange={onChange}
          />
        )}
      </div>
    </div>
  )
}

const COUNTER_TONE = (length: number, ideal: [number, number], max: number) =>
  length > max ? 'text-danger' : length >= ideal[0] && length <= ideal[1] ? 'text-success' : undefined

export function PageInspector({
  page,
  pageId,
  errors,
  sectionCount,
  onChange,
}: {
  page: PageDraft
  pageId: number
  errors: Record<string, string>
  sectionCount: number
  onChange: (recipe: (draft: PageDraft) => PageDraft, key?: string) => void
}) {
  const titleId = useId()
  const slugId = useId()
  const seoTitleId = useId()
  const seoDescriptionId = useId()
  const [seoOpen, setSeoOpen] = useState(true)
  const meta = page.meta
  const seoTitle = meta.title ?? ''
  const seoDescription = meta.description ?? ''
  const previewTitle = seoTitle || page.title
  const setMeta = (key: keyof PageDraft['meta'], value: unknown) =>
    onChange((draft) => ({ ...draft, meta: { ...draft.meta, [key]: value } }), `meta.${key}`)

  return (
    <div className="flex h-full flex-col">
      <div className="border-b px-4 py-4">
        <h2 className="text-[15px] font-semibold">Page settings</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {sectionCount} section{sectionCount === 1 ? '' : 's'}. Click a section on the canvas to edit it.
        </p>
      </div>
      <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5">
        <FieldShell label="Page title" htmlFor={titleId} required error={errors.title}>
          <Input id={titleId} value={page.title} onChange={(event) => onChange((draft) => ({ ...draft, title: event.target.value }), 'title')} />
        </FieldShell>
        <FieldShell
          label="URL"
          htmlFor={slugId}
          required
          error={errors.slug}
          description={page.slug === 'home' ? 'This page is your homepage.' : 'Lowercase letters, numbers and dashes. Use “home” for the homepage.'}
        >
          <div className="flex items-center rounded-md border border-input bg-surface shadow-xs focus-within:outline-2 focus-within:outline-ring">
            <span className="pl-3 text-sm text-muted-foreground">/</span>
            <input
              id={slugId}
              value={page.slug}
              onChange={(event) => onChange((draft) => ({ ...draft, slug: event.target.value.toLowerCase() }), 'slug')}
              onBlur={() => onChange((draft) => ({ ...draft, slug: slugify(draft.slug) || slugify(draft.title) }), 'slug')}
              className="h-10 min-w-0 flex-1 bg-transparent pr-3 pl-0.5 text-sm focus:outline-none"
            />
          </div>
        </FieldShell>

        <div className="rounded-xl border">
          <button
            type="button"
            aria-expanded={seoOpen}
            onClick={() => setSeoOpen((open) => !open)}
            className="flex w-full items-center justify-between px-3 py-2.5 text-[13px] font-semibold"
          >
            Search & social
            <span className="text-xs font-normal text-muted-foreground">{seoOpen ? 'Hide' : 'Show'}</span>
          </button>
          {seoOpen ? (
            <div className="space-y-5 border-t px-3 pt-4 pb-4">
              <div className="rounded-lg bg-muted/50 p-3" aria-label="Search result preview">
                <p className="truncate text-xs text-success">example.com{pagePath(page.slug || 'page')}</p>
                <p className="truncate text-[15px] text-[#1a0dab]">{previewTitle || 'Page title'}</p>
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {seoDescription || 'Add a description to control what search engines show under the title.'}
                </p>
              </div>
              <FieldShell
                label="SEO title"
                htmlFor={seoTitleId}
                error={errors['meta.title']}
                description="Defaults to the page title. Aim for 50–60 characters."
                counter={<span className={COUNTER_TONE(seoTitle.length, [50, 60], 70)}>{seoTitle.length}/70</span>}
              >
                <Input id={seoTitleId} value={seoTitle} placeholder={page.title} onChange={(event) => setMeta('title', event.target.value)} />
              </FieldShell>
              <FieldShell
                label="Description"
                htmlFor={seoDescriptionId}
                error={errors['meta.description']}
                description="Aim for 120–155 characters."
                counter={<span className={COUNTER_TONE(seoDescription.length, [120, 155], 160)}>{seoDescription.length}/160</span>}
              >
                <Textarea id={seoDescriptionId} rows={3} value={seoDescription} onChange={(event) => setMeta('description', event.target.value)} />
              </FieldShell>
              <MediaField
                label="Social share image"
                description="Shown when the page is shared. Recommended 1200 × 630."
                value={meta.image}
                onChange={(value: Media | null) => setMeta('image', value)}
              />
              <Switch
                label="Hide from search engines"
                description="Adds noindex and leaves the page out of the sitemap."
                checked={Boolean(meta.noIndex)}
                onChange={(value) => setMeta('noIndex', value)}
              />
            </div>
          ) : null}
        </div>

        <a
          href={`/admin/collections/pages/${pageId}?classic=1`}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground hover:text-foreground"
        >
          <ExternalLink aria-hidden="true" className="size-3.5" /> Open in the classic editor (versions, advanced)
        </a>
      </div>
    </div>
  )
}

