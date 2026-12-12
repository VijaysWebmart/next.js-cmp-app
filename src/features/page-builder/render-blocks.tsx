import { Fragment } from 'react'

import type { Page } from '@/payload-types'

import { ArticlesBlockComponent } from './blocks/articles/component'
import { CallToActionBlockComponent } from './blocks/call-to-action/component'
import { ContentBlockComponent } from './blocks/content/component'
import { FaqBlockComponent } from './blocks/faq/component'
import { FeatureAccordionBlockComponent } from './blocks/feature-accordion/component'
import { FeatureGridBlockComponent } from './blocks/feature-grid/component'
import { GalleryBlockComponent } from './blocks/gallery/component'
import { HeroBlockComponent } from './blocks/hero/component'
import { LogoCloudBlockComponent } from './blocks/logo-cloud/component'
import { MediaContentBlockComponent } from './blocks/media-content/component'
import { MediaBlockComponent } from './blocks/media/component'
import { PricingBlockComponent } from './blocks/pricing/component'
import { StatsBlockComponent } from './blocks/stats/component'
import { TeamBlockComponent } from './blocks/team/component'
import { TestimonialsBlockComponent } from './blocks/testimonials/component'

export type PageBlock = NonNullable<Page['layout']>[number]

function renderBlock(block: PageBlock, index: number) {
  switch (block.blockType) {
    case 'hero':
      return <HeroBlockComponent block={block} priority={index === 0} />
    case 'content':
      return <ContentBlockComponent block={block} />
    case 'mediaContent':
      return <MediaContentBlockComponent block={block} />
    case 'featureGrid':
      return <FeatureGridBlockComponent block={block} />
    case 'featureAccordion':
      return <FeatureAccordionBlockComponent block={block} />
    case 'articles':
      return <ArticlesBlockComponent block={block} />
    case 'faq':
      return <FaqBlockComponent block={block} />
    case 'mediaBlock':
      return <MediaBlockComponent block={block} />
    case 'gallery':
      return <GalleryBlockComponent block={block} />
    case 'callToAction':
      return <CallToActionBlockComponent block={block} />
    case 'stats':
      return <StatsBlockComponent block={block} />
    case 'testimonials':
      return <TestimonialsBlockComponent block={block} />
    case 'pricing':
      return <PricingBlockComponent block={block} />
    case 'team':
      return <TeamBlockComponent block={block} />
    case 'logoCloud':
      return <LogoCloudBlockComponent block={block} />
    default: {
      const unknown: never = block
      return unknown
    }
  }
}

/** Renders page-builder sections in order. */
export function RenderBlocks({
  blocks,
  priorityFirst = true,
}: {
  blocks: Page['layout']
  /** Preload the first section's image (the page's LCP). Disable when the list is not at the top of the page. */
  priorityFirst?: boolean
}) {
  if (!blocks?.length) return null
  return (
    <>
      {blocks.map((block, index) => (
        <Fragment key={block.id ?? index}>{renderBlock(block, priorityFirst ? index : index + 1)}</Fragment>
      ))}
    </>
  )
}
