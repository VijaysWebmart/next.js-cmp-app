import type { NavItem } from '@/types/navigation'

export const siteConfig = {
  name: 'Next.js CMS',
  description: 'A production-ready Next.js 16 and Payload CMS foundation.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  locale: 'en',
} as const

export const mainNav: NavItem[] = [
  { title: 'Home', href: '/' },
  { title: 'Design system', href: '/design-system' },
]

export const footerNav: NavItem[] = [
  { title: 'Design system', href: '/design-system' },
  { title: 'CMS admin', href: '/admin', external: false },
]
