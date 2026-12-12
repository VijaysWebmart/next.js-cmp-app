import type { Block } from 'payload'

import { alignField, designTab, headingFields } from '../../fields/design'

export const TestimonialsBlock: Block = {
  slug: 'testimonials',
  interfaceName: 'TestimonialsBlock',
  labels: { singular: 'Testimonials', plural: 'Testimonial sections' },
  admin: {
    components: { Label: '/features/page-builder/admin/block-row-label#BlockRowLabel' },
    group: 'Marketing',
    images: { thumbnail: { url: '/blocks/testimonials.svg', alt: 'Customer quotes with names and photos' } },
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            ...headingFields(),
            {
              name: 'items',
              type: 'array',
              label: 'Quotes',
              minRows: 1,
              maxRows: 9,
              labels: { singular: 'Quote', plural: 'Quotes' },
              admin: { components: { RowLabel: '/features/page-builder/admin/row-label#RowLabel' } },
              fields: [
                { name: 'quote', type: 'textarea', required: true, admin: { rows: 3 } },
                {
                  type: 'row',
                  fields: [
                    { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
                    {
                      name: 'role',
                      type: 'text',
                      admin: { width: '50%', placeholder: 'Head of Marketing, Company' },
                    },
                  ],
                },
                { name: 'avatar', type: 'upload', relationTo: 'media', label: 'Photo' },
              ],
            },
          ],
        },
        designTab({
          scheme: 'muted',
          fields: [
            {
              name: 'layout',
              type: 'select',
              defaultValue: 'grid',
              required: true,
              options: [
                { label: 'Grid of cards', value: 'grid' },
                { label: 'Featured: first quote large, others below', value: 'featured' },
                { label: 'Marquee: continuous scrolling row', value: 'marquee' },
              ],
            },
            alignField,
          ],
        }),
      ],
    },
  ],
}
