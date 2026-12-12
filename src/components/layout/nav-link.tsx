'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

export interface NavLinkProps {
  href: string
  children: ReactNode
  className?: string
  activeClassName?: string
  /** Match nested routes too (e.g. /blog matches /blog/post). */
  matchNested?: boolean
  /** Opens in a new tab. */
  external?: boolean
  onClick?: () => void
}

export function NavLink({
  href,
  children,
  className,
  activeClassName = 'text-foreground',
  matchNested = false,
  external = false,
  onClick,
}: NavLinkProps) {
  const pathname = usePathname()
  const active = pathname === href || (matchNested && href !== '/' && pathname.startsWith(`${href}/`))

  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(className, active && activeClassName)}
      onClick={onClick}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </Link>
  )
}
