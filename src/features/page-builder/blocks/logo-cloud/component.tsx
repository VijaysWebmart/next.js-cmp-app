import { Container } from '@/components/layout/container'
import { cn } from '@/lib/cn'
import type { LogoCloudBlock } from '@/payload-types'

import { CmsImage } from '../../components/cms-image'
import { BlockSection } from '../../components/section'

export function LogoCloudBlockComponent({ block }: { block: LogoCloudBlock }) {
  const logos = block.logos ?? []

  return (
    <BlockSection design={block.design} label={block.heading ?? 'Logos'}>
      <Container>
        {block.heading ? (
          <h2 className="text-center text-sm font-semibold text-muted-foreground">{block.heading}</h2>
        ) : null}
        <ul
          className={cn(
            'flex flex-wrap items-center justify-center gap-x-10 gap-y-8 sm:gap-x-14',
            block.heading && 'mt-8',
          )}
        >
          {logos.map((item, index) => (
            <li key={item.id ?? index}>
              <CmsImage
                media={item.logo}
                alt={item.name}
                sizes="160px"
                fit="natural"
                className={cn(
                  'h-7 w-auto max-w-36 object-contain sm:h-8',
                  block.design.grayscale !== false &&
                    'opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0',
                )}
              />
            </li>
          ))}
        </ul>
      </Container>
    </BlockSection>
  )
}
