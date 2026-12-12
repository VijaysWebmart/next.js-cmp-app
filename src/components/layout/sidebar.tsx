import type { NavItem } from '@/types/navigation'

import { NavLink } from './nav-link'

export interface SidebarProps {
  label: string
  items: NavItem[]
  className?: string
}

/** Vertical navigation for docs/dashboard style layouts. Sticky on large screens. */
export function Sidebar({ label, items, className }: SidebarProps) {
  return (
    <nav aria-label={label} className={className}>
      <p className="mb-2 px-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</p>
      <ul className="grid gap-0.5">
        {items.map((item) => (
          <li key={item.href}>
            <NavLink
              href={item.href}
              className="block rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              activeClassName="bg-muted font-medium text-foreground"
            >
              {item.title}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
