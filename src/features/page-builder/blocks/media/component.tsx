import { Container } from '@/components/layout/container'
import { cn } from '@/lib/cn'
import type { MediaBlock } from '@/payload-types'

import { CmsImage } from '../../components/cms-image'
import { BlockSection } from '../../components/section'

const sizes = {
  narrow: { container: 'sm', sizes: '(min-width: 768px) 768px, 100vw' },
  wide: { container: 'md', sizes: '(min-width: 1024px) 1024px, 100vw' },
  container: { container: 'lg', sizes: '(min-width: 1280px) 1280px, 100vw' },
  full: { container: 'full', sizes: '100vw' },
} as const

export function MediaBlockComponent({ block }: { block: MediaBlock }) {
  const size = block.design.size ?? 'wide'
  const edge = size === 'full'
  const { container, sizes: imageSizes } = sizes[size]

  return (
    <BlockSection design={block.design}>
      <Container size={container} className={cn(edge && 'px-0 sm:px-0 lg:px-0')}>
        <figure>
          <div className={cn('overflow-hidden bg-muted', !edge && 'rounded-2xl border')}>
            <CmsImage media={block.media} sizes={imageSizes} />
          </div>
          {block.caption ? (
            <figcaption className={cn('mt-3 text-center text-sm text-muted-foreground', edge && 'px-4')}>
              {block.caption}
            </figcaption>
          ) : null}
        </figure>
      </Container>
    </BlockSection>
  )
}
