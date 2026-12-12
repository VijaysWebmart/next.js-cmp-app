import type { GlobalConfig } from 'payload'

import { linkField } from '@/features/page-builder/fields/link'

import { revalidateLayout } from './revalidate-layout'

export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Header',
  admin: { group: 'Site settings', description: 'Main navigation shown at the top of every page.' },
  access: { read: () => true },
  hooks: { afterChange: [revalidateLayout] },
  fields: [
    {
      name: 'navItems',
      type: 'array',
      label: 'Menu items',
      maxRows: 8,
      labels: { singular: 'Menu item', plural: 'Menu items' },
      admin: {
        initCollapsed: true,
        components: { RowLabel: '/features/page-builder/admin/row-label#LinkRowLabel' },
      },
      fields: [linkField({ name: 'link', label: false, appearance: false })],
    },
    {
      name: 'enableCta',
      type: 'checkbox',
      label: 'Show a button on the right',
    },
    {
      ...linkField({ name: 'cta', label: 'Header button', defaultAppearance: 'primary' }),
      admin: { hideGutter: true, condition: (data) => Boolean(data?.enableCta) },
    },
  ],
}
