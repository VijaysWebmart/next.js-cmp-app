import type { GlobalConfig } from 'payload'

import { linkField } from '@/features/page-builder/fields/link'

import { revalidateLayout } from './revalidate-layout'

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Footer',
  admin: { group: 'Site settings', description: 'Footer columns, tagline and copyright line.' },
  access: { read: () => true },
  hooks: { afterChange: [revalidateLayout] },
  fields: [
    {
      name: 'tagline',
      type: 'textarea',
      admin: { rows: 2, description: 'Short description shown under the site name.' },
    },
    {
      name: 'columns',
      type: 'array',
      label: 'Link columns',
      maxRows: 4,
      labels: { singular: 'Column', plural: 'Columns' },
      admin: { components: { RowLabel: '/features/page-builder/admin/row-label#RowLabel' } },
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'links',
          type: 'array',
          maxRows: 8,
          labels: { singular: 'Link', plural: 'Links' },
          admin: {
            initCollapsed: true,
            components: { RowLabel: '/features/page-builder/admin/row-label#LinkRowLabel' },
          },
          fields: [linkField({ name: 'link', label: false, appearance: false })],
        },
      ],
    },
    {
      name: 'copyright',
      type: 'text',
      admin: { description: 'Leave empty for "© <year> <site name>". Use {year} to insert the current year.' },
    },
  ],
}
