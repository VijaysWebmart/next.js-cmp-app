import type { Block } from 'payload'

import { designTab } from '../../fields/design'

export const LogoCloudBlock: Block = {
  slug: 'logoCloud',
  interfaceName: 'LogoCloudBlock',
  labels: { singular: 'Logos', plural: 'Logo rows' },
  admin: {
    components: { Label: '/features/page-builder/admin/block-row-label#BlockRowLabel' },
    group: 'Marketing',
    images: { thumbnail: { url: '/blocks/logo-cloud.svg', alt: 'Row of customer or partner logos' } },
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            { name: 'heading', type: 'text', admin: { placeholder: 'Trusted by teams at' } },
            {
              name: 'logos',
              type: 'array',
              minRows: 1,
              maxRows: 12,
              labels: { singular: 'Logo', plural: 'Logos' },
              admin: { components: { RowLabel: '/features/page-builder/admin/row-label#RowLabel' } },
              fields: [
                { name: 'name', type: 'text', required: true },
                { name: 'logo', type: 'upload', relationTo: 'media', required: true },
              ],
            },
          ],
        },
        designTab({
          paddingTop: 'md',
          paddingBottom: 'md',
          fields: [
            {
              name: 'grayscale',
              type: 'checkbox',
              label: 'Show logos in greyscale (colour on hover)',
              defaultValue: true,
            },
          ],
        }),
      ],
    },
  ],
}
