import type { Metadata } from 'next'
import Link from 'next/link'

import { Container } from '@/components/layout/container'
import { PageHeader } from '@/components/shared/page-header'
import { Badge, buttonVariants } from '@/components/ui'
import { RenderBlocks } from '@/features/page-builder/render-blocks'
import { blockLibrary } from '@/features/page-builder/sample/content'
import { staticMedia } from '@/features/page-builder/sample/media'

export const metadata: Metadata = {
  title: 'Section library',
  description: 'Every page-builder section and its variations.',
  robots: { index: false },
}

export default function BlockLibraryPage() {
  const entries = blockLibrary(staticMedia)
  const total = new Set(entries.map((entry) => entry.title)).size

  return (
    <>
      <Container className="py-12 sm:py-16">
        <PageHeader
          eyebrow="Page builder"
          title="Section library"
          description={`${total} sections and ${entries.length} variations. Everything here can be added to a page from the CMS with “Add Section”.`}
          actions={
            <>
              <Link href="/admin/collections/pages/create" className={buttonVariants()}>
                Create a page
              </Link>
              <Link href="/design-system" className={buttonVariants({ variant: 'outline' })}>
                UI components
              </Link>
            </>
          }
        />
      </Container>
      {entries.map((entry, index) => (
        <div key={`${entry.title}-${entry.variant}`} className="border-t">
          <Container className="flex items-center gap-2 py-3 text-sm">
            <Badge tone="info">{entry.title}</Badge>
            <span className="text-muted-foreground">{entry.variant}</span>
          </Container>
          <RenderBlocks blocks={[entry.block]} priorityFirst={index === 0} />
        </div>
      ))}
    </>
  )
}
