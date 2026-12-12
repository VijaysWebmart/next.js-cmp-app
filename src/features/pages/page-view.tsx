import { LayoutTemplate } from 'lucide-react'

import { Container } from '@/components/layout/container'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { RenderBlocks } from '@/features/page-builder/render-blocks'
import type { Page } from '@/payload-types'

import { LivePreviewListener } from './live-preview-listener'

export function PageView({ page, preview = false }: { page: Page; preview?: boolean }) {
  const blocks = page.layout ?? []
  const hasHero = blocks.some((block) => block.blockType === 'hero')

  return (
    <article>
      {preview ? <LivePreviewListener /> : null}
      {!hasHero ? (
        <Container size="md" className="pt-14 pb-4 sm:pt-20">
          <PageHeader title={page.title} />
        </Container>
      ) : null}
      {blocks.length ? (
        <RenderBlocks blocks={blocks} />
      ) : (
        <Container size="md" className="py-16">
          <EmptyState
            icon={LayoutTemplate}
            title="This page has no sections yet"
            description="Open the page in the CMS and use “Add Section” to start building."
          />
        </Container>
      )}
    </article>
  )
}
