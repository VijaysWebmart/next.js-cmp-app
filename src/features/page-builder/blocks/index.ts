import type { Block } from 'payload'

import { ArticlesBlock } from './articles/config'
import { CallToActionBlock } from './call-to-action/config'
import { ContentBlock } from './content/config'
import { FaqBlock } from './faq/config'
import { FeatureAccordionBlock } from './feature-accordion/config'
import { FeatureGridBlock } from './feature-grid/config'
import { GalleryBlock } from './gallery/config'
import { HeroBlock } from './hero/config'
import { LogoCloudBlock } from './logo-cloud/config'
import { MediaContentBlock } from './media-content/config'
import { MediaBlock } from './media/config'
import { PricingBlock } from './pricing/config'
import { StatsBlock } from './stats/config'
import { TeamBlock } from './team/config'
import { TestimonialsBlock } from './testimonials/config'

/** Order here is the order editors see in the "Add section" drawer (grouped by admin.group). */
export const pageBlocks: Block[] = [
  HeroBlock,
  ContentBlock,
  MediaContentBlock,
  FeatureGridBlock,
  FeatureAccordionBlock,
  FaqBlock,
  MediaBlock,
  GalleryBlock,
  CallToActionBlock,
  StatsBlock,
  TestimonialsBlock,
  PricingBlock,
  TeamBlock,
  ArticlesBlock,
  LogoCloudBlock,
]
