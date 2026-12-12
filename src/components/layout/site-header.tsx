import { LayoutTemplate } from 'lucide-react'
import Link from 'next/link'

import { mainNav, siteConfig } from '@/config/site'
import { CmsLink } from '@/features/page-builder/components/cms-link'
import { toNavItems } from '@/features/page-builder/navigation'
import { getHeader } from '@/services/site-settings'

import { Container } from './container'
import { MobileNav } from './mobile-nav'
import { NavLink } from './nav-link'

export async function SiteHeader() {
  const header = await getHeader()
  const cmsItems = toNavItems(header?.navItems)
  const items = cmsItems.length ? cmsItems : mainNav
  const cta = header?.enableCta ? header.cta : null

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <Container className="relative flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <LayoutTemplate aria-hidden="true" className="size-5 text-primary" />
          <span>{siteConfig.name}</span>
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {items.map((item) => (
              <li key={item.href}>
                <NavLink
                  href={item.href}
                  external={item.external}
                  className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.title}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          {cta ? <CmsLink link={cta} size="sm" className="hidden sm:inline-flex" /> : null}
          <MobileNav items={items} />
        </div>
      </Container>
    </header>
  )
}
