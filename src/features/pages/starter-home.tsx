import { Blocks, Gauge, ShieldCheck } from 'lucide-react'
import Link from 'next/link'

import { Container } from '@/components/layout/container'
import { PageHeader } from '@/components/shared/page-header'
import { buttonVariants, Card, CardDescription, CardHeader, CardTitle } from '@/components/ui'

const features = [
  {
    icon: Blocks,
    title: 'Page builder',
    description: '12 designed sections — heroes, features, pricing, FAQs and more — with live preview.',
  },
  {
    icon: Gauge,
    title: 'Performance first',
    description: 'Server components by default, next/font, next/image and no heavy UI libraries.',
  },
  {
    icon: ShieldCheck,
    title: 'Content you control',
    description: 'Payload CMS 3 with PostgreSQL, running inside the same Next.js app at /admin.',
  },
]

/** Shown until a page with the slug "home" is published in the CMS. */
export function StarterHome() {
  return (
    <Container className="grid gap-12 py-12 sm:py-20">
      <PageHeader
        eyebrow="Next.js 16 · React 19 · Payload CMS 3"
        title="A clean foundation for content-driven apps"
        description="Create a page with the slug “home” in the CMS to replace this placeholder with your own homepage."
        actions={
          <>
            <Link href="/admin/collections/pages/create" className={buttonVariants({ size: 'lg' })}>
              Build your homepage
            </Link>
            <Link href="/design-system/blocks" className={buttonVariants({ size: 'lg', variant: 'outline' })}>
              Browse sections
            </Link>
          </>
        }
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon: Icon, title, description }) => (
          <li key={title} className="flex">
            <Card className="w-full">
              <CardHeader className="pb-5 sm:pb-6">
                <Icon aria-hidden="true" className="mb-2 size-6 text-primary" />
                <CardTitle as="h2">{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Card>
          </li>
        ))}
      </ul>
    </Container>
  )
}
