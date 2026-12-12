import { ArrowRight } from 'lucide-react'

import { Container } from '@/components/layout/container'
import { cn } from '@/lib/cn'
import type { FeatureAccordionBlock } from '@/payload-types'

import { CmsImage, isMedia } from '../../components/cms-image'
import { CmsLink } from '../../components/cms-link'
import { BlockIcon } from '../../components/icon'
import { SectionHeading } from '../../components/section-heading'
import { BlockSection } from '../../components/section'
import { FeatureAccordion } from './accordion'

export function FeatureAccordionBlockComponent({ block }: { block: FeatureAccordionBlock }) {
  const { design } = block
  const items = block.items ?? []

  return (
    <BlockSection design={design} label={block.heading}>
      <Container>
        <SectionHeading eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} align={design.align} />
        <div className={cn((block.heading || block.intro) && 'mt-12 sm:mt-16')}>
          <FeatureAccordion
            mediaLeft={design.mediaPosition === 'left'}
            items={items.map((item, index) => ({
              key: item.id ?? String(index),
              title: item.title,
              text: item.text,
              icon: item.icon ? <BlockIcon name={item.icon} className="size-5" /> : undefined,
              link: item.enableLink ? (
                <CmsLink link={item.link} appearance="link" className="text-sm">
                  {item.link?.label}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </CmsLink>
              ) : undefined,
            }))}
            images={items.map((item) =>
              isMedia(item.media) ? (
                <CmsImage media={item.media} fill sizes="(min-width: 1024px) 50vw, 100vw" />
              ) : null,
            )}
          />
        </div>
      </Container>
    </BlockSection>
  )
}
