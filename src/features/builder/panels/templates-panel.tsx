'use client'

import { useMemo } from 'react'

import type { PageBlock } from '@/features/page-builder/render-blocks'
import { samplePages } from '@/features/page-builder/sample/content'
import type { MediaResolver } from '@/features/page-builder/sample/media'

import { BLOCKS_BY_SLUG } from '../lib/schema'

const DESCRIPTIONS: Record<string, string> = {
  home: 'Landing page: hero, logos, features, numbers, testimonials, FAQ and a call to action.',
  about: 'Company story: intro, image, values, numbers, gallery and a hiring call to action.',
  pricing: 'Plans: pricing table, integrations, a testimonial, billing FAQ and a final nudge.',
  product: 'Product launch: dark hero with a quote, numbers ticker, feature accordion, bento grid, articles and FAQ.',
}

/** Whole-page starting points built from the designed sample content. */
export function TemplatesPanel({ media, onApply }: { media: MediaResolver; onApply: (layout: PageBlock[], name: string) => void }) {
  const templates = useMemo(() => samplePages(media), [media])

  return (
    <div className="h-full space-y-3 overflow-y-auto p-3">
      <p className="px-1 text-xs text-muted-foreground">
        Replaces the sections on this page. You can undo with Ctrl+Z, and nothing is live until you publish.
      </p>
      {templates.map((template) => (
        <article key={template.slug} className="rounded-xl border bg-surface p-4">
          <h3 className="text-sm font-semibold">{template.title === 'Home' ? 'Landing page' : `${template.title} page`}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{DESCRIPTIONS[template.slug]}</p>
          <ol className="mt-3 flex flex-wrap gap-1">
            {template.layout.map((block, index) => (
              <li key={index} className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                {BLOCKS_BY_SLUG.get(block.blockType)?.label ?? block.blockType}
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={() => onApply(structuredClone(template.layout), template.title)}
            className="mt-4 inline-flex h-8 w-full items-center justify-center rounded-md border text-[13px] font-medium hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
          >
            Use this template
          </button>
        </article>
      ))}
    </div>
  )
}
