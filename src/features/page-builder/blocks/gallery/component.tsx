import { Container } from '@/components/layout/container'
import { cn } from '@/lib/cn'
import type { GalleryBlock } from '@/payload-types'

import { CmsImage } from '../../components/cms-image'
import { SectionHeading } from '../../components/section-heading'
import { BlockSection } from '../../components/section'

const columns = {
  '2': { grid: 'sm:grid-cols-2', sizes: '(min-width: 640px) 50vw, 100vw' },
  '3': { grid: 'sm:grid-cols-2 lg:grid-cols-3', sizes: '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw' },
  '4': { grid: 'grid-cols-2 lg:grid-cols-4', sizes: '(min-width: 1024px) 25vw, 50vw' },
} as const

const aspects = {
  landscape: 'aspect-[4/3]',
  square: 'aspect-square',
  portrait: 'aspect-[3/4]',
} as const

export function GalleryBlockComponent({ block }: { block: GalleryBlock }) {
  const { design } = block
  const { grid, sizes } = columns[design.columns ?? '3']
  const images = block.images ?? []

  return (
    <BlockSection design={design} label={block.heading ?? 'Gallery'}>
      <Container>
        <SectionHeading eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} align={design.align} />
        <ul className={cn('grid gap-4 sm:gap-6', grid, (block.heading || block.intro) && 'mt-12')}>
          {images.map((item, index) => (
            <li key={item.id ?? index}>
              <figure className="group">
                <div className={cn('relative overflow-hidden rounded-xl bg-muted', aspects[design.aspect ?? 'landscape'])}>
                  <CmsImage
                    media={item.media}
                    fill
                    sizes={sizes}
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                {item.caption ? (
                  <figcaption className="mt-2 text-sm text-muted-foreground">{item.caption}</figcaption>
                ) : null}
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </BlockSection>
  )
}
