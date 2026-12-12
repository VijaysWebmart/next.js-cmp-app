import type { Block } from 'payload'

import { alignField, designTab, headingFields } from '../../fields/design'
import { linkField } from '../../fields/link'

const ROW_LABEL = '/features/page-builder/admin/row-label#RowLabel'

export const PricingBlock: Block = {
  slug: 'pricing',
  interfaceName: 'PricingBlock',
  labels: { singular: 'Pricing', plural: 'Pricing tables' },
  admin: {
    components: { Label: '/features/page-builder/admin/block-row-label#BlockRowLabel' },
    group: 'Marketing',
    images: { thumbnail: { url: '/blocks/pricing.svg', alt: 'Pricing plans side by side' } },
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
              name: 'plans',
              type: 'array',
              minRows: 1,
              maxRows: 4,
              labels: { singular: 'Plan', plural: 'Plans' },
              admin: { components: { RowLabel: ROW_LABEL } },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
                    {
                      name: 'highlighted',
                      type: 'checkbox',
                      label: 'Highlight this plan',
                      admin: { width: '50%', style: { alignSelf: 'flex-end' } },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'price', type: 'text', required: true, admin: { width: '33%', placeholder: '$29' } },
                    { name: 'period', type: 'text', admin: { width: '33%', placeholder: '/month' } },
                    { name: 'badge', type: 'text', admin: { width: '33%', placeholder: 'Most popular' } },
                  ],
                },
                { name: 'description', type: 'textarea', admin: { rows: 2 } },
                {
                  name: 'features',
                  type: 'array',
                  label: 'Included',
                  labels: { singular: 'Feature', plural: 'Features' },
                  admin: { initCollapsed: true, components: { RowLabel: ROW_LABEL } },
                  fields: [{ name: 'label', type: 'text', required: true }],
                },
                linkField({ label: 'Button', appearance: false }),
              ],
            },
            { name: 'footnote', type: 'text', admin: { placeholder: 'Prices exclude VAT. Cancel anytime.' } },
          ],
        },
        designTab({ fields: [alignField] }),
      ],
    },
  ],
}
