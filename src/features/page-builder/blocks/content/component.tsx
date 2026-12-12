import { Container } from '@/components/layout/container'
import { cn } from '@/lib/cn'
import type { ContentBlock } from '@/payload-types'

import { CmsLink } from '../../components/cms-link'
import { RichText } from '../../components/rich-text'
import { BlockSection } from '../../components/section'

const containerSize = { narrow: 'sm', default: 'md', wide: 'lg' } as const

const colSpan = {
  full: 'lg:col-span-12',
  half: 'md:col-span-6',
  oneThird: 'md:col-span-6 lg:col-span-4',
  twoThirds: 'lg:col-span-8',
} as const

export function ContentBlockComponent({ block }: { block: ContentBlock }) {
  const columns = block.columns ?? []
  if (!columns.length) return null

  return (
    <BlockSection design={block.design}>
      <Container size={containerSize[block.design.width ?? 'narrow']}>
        <div className="grid gap-x-12 gap-y-10 md:grid-cols-12">
          {columns.map((column, index) => (
            <div key={column.id ?? index} className={cn('min-w-0 md:col-span-12', colSpan[column.size ?? 'full'])}>
              <RichText data={column.richText} />
              {column.enableLink ? <CmsLink link={column.link} className="mt-6" /> : null}
            </div>
          ))}
        </div>
      </Container>
    </BlockSection>
  )
}
