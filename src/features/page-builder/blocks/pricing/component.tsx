import { Check } from 'lucide-react'

import { Container } from '@/components/layout/container'
import { cn } from '@/lib/cn'
import type { PricingBlock } from '@/payload-types'

import { CmsLink } from '../../components/cms-link'
import { SectionHeading } from '../../components/section-heading'
import { BlockSection } from '../../components/section'

const lgColumns = ['', 'lg:grid-cols-1 lg:max-w-md lg:mx-auto', 'lg:grid-cols-2 lg:max-w-4xl lg:mx-auto', 'lg:grid-cols-3', 'lg:grid-cols-4']

export function PricingBlockComponent({ block }: { block: PricingBlock }) {
  const { design } = block
  const plans = block.plans ?? []

  return (
    <BlockSection design={design} label={block.heading ?? 'Pricing'}>
      <Container>
        <SectionHeading eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} align={design.align} />
        <ul
          className={cn(
            'grid items-stretch gap-6 md:grid-cols-2',
            lgColumns[Math.min(plans.length, 4)],
            (block.heading || block.intro) && 'mt-12 sm:mt-16',
          )}
        >
          {plans.map((plan, index) => (
            <li
              key={plan.id ?? index}
              className={cn(
                'relative flex flex-col rounded-2xl border bg-surface p-6 shadow-xs sm:p-8',
                plan.highlighted && 'border-primary shadow-xl shadow-primary/10 ring-1 ring-primary',
              )}
            >
              {plan.badge ? (
                <p className="absolute -top-3 left-6 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-sm">
                  {plan.badge}
                </p>
              ) : null}
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              {plan.description ? (
                <p className="mt-2 text-sm text-pretty text-muted-foreground">{plan.description}</p>
              ) : null}
              <p className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-bold tracking-tight tabular-nums">{plan.price}</span>
                {plan.period ? <span className="text-sm text-muted-foreground">{plan.period}</span> : null}
              </p>
              <CmsLink
                link={plan.link}
                appearance={plan.highlighted ? 'primary' : 'outline'}
                className="mt-6 w-full"
              />
              {plan.features?.length ? (
                <ul className="mt-8 grid gap-3 border-t pt-6 text-sm">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={feature.id ?? featureIndex} className="flex gap-3">
                      <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>{feature.label}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
        {block.footnote ? (
          <p className="mt-10 text-center text-sm text-muted-foreground">{block.footnote}</p>
        ) : null}
      </Container>
    </BlockSection>
  )
}
