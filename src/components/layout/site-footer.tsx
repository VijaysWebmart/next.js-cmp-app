import { LayoutTemplate } from 'lucide-react'
import Link from 'next/link'

import { footerNav, siteConfig } from '@/config/site'
import { toNavItems } from '@/features/page-builder/navigation'
import { getFooter } from '@/services/site-settings'
import type { NavItem } from '@/types/navigation'

import { Container } from './container'

function FooterLink({ item }: { item: NavItem }) {
  return (
    <Link
      href={item.href}
      className="text-muted-foreground transition-colors hover:text-foreground"
      {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {item.title}
    </Link>
  )
}

export async function SiteFooter() {
  const footer = await getFooter()
  const year = new Date().getFullYear()
  const columns = (footer?.columns ?? [])
    .map((column) => ({ title: column.title, items: toNavItems(column.links) }))
    .filter((column) => column.items.length)
  const copyright = footer?.copyright
    ? footer.copyright.replace('{year}', String(year))
    : `© ${year} ${siteConfig.name}`

  return (
    <footer className="mt-auto border-t bg-muted/40 text-sm">
      <Container className="grid gap-10 py-12 md:grid-cols-12">
        <div className="grid max-w-sm content-start gap-3 md:col-span-4">
          <Link href="/" className="flex w-fit items-center gap-2 text-base font-semibold tracking-tight">
            <LayoutTemplate aria-hidden="true" className="size-5 text-primary" />
            {siteConfig.name}
          </Link>
          <p className="text-muted-foreground">{footer?.tagline || siteConfig.description}</p>
        </div>
        {columns.length ? (
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8 lg:grid-cols-4">
            {columns.map((column) => (
              <nav key={column.title} aria-label={column.title} className="grid content-start gap-3">
                <h2 className="font-semibold">{column.title}</h2>
                <ul className="grid gap-2">
                  {column.items.map((item) => (
                    <li key={item.href}>
                      <FooterLink item={item} />
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        ) : (
          <nav aria-label="Footer" className="md:col-span-8 md:justify-self-end">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {footerNav.map((item) => (
                <li key={item.href}>
                  <FooterLink item={item} />
                </li>
              ))}
            </ul>
          </nav>
        )}
      </Container>
      <div className="border-t">
        <Container className="py-6 text-muted-foreground">
          <p>{copyright}</p>
        </Container>
      </div>
    </footer>
  )
}
