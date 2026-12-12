import type { Block } from 'payload'

import { alignField, designTab, headingFields } from '../../fields/design'

export const StatsBlock: Block = {
  slug: 'stats',
  interfaceName: 'StatsBlock',
  labels: { singular: 'Numbers', plural: 'Number sections' },
  admin: {
    components: { Label: '/features/page-builder/admin/block-row-label#BlockRowLabel' },
    group: 'Marketing',
    images: { thumbnail: { url: '/blocks/stats.svg', alt: 'Row of large key figures' } },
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
              label: 'Figures',
              minRows: 1,
              maxRows: 6,
              labels: { singular: 'Figure', plural: 'Figures' },
              admin: { components: { RowLabel: '/features/page-builder/admin/row-label#RowLabel' } },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', type: 'text', required: true, admin: { width: '40%', placeholder: '98%' } },
                    {
                      name: 'label',
                      type: 'text',
                      required: true,
                      admin: { width: '60%', placeholder: 'Customer satisfaction' },
                    },
                  ],
                },
                { name: 'description', type: 'text' },
              ],
            },
          ],
        },
        designTab({
          paddingTop: 'md',
          paddingBottom: 'md',
          fields: [
            {
              name: 'style',
              type: 'select',
              defaultValue: 'divided',
              required: true,
              options: [
                { label: 'Divided', value: 'divided' },
                { label: 'Cards', value: 'cards' },
                { label: 'Plain', value: 'plain' },
                { label: 'Ticker', value: 'ticker' },
              ],
            },
            alignField,
          ],
        }),
      ],
    },
  ],
}
