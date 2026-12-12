import type { Block } from 'payload'

import { designTab, headingFields } from '../../fields/design'

export const FaqBlock: Block = {
  slug: 'faq',
  interfaceName: 'FaqBlock',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  admin: {
    components: { Label: '/features/page-builder/admin/block-row-label#BlockRowLabel' },
    group: 'Content',
    images: { thumbnail: { url: '/blocks/faq.svg', alt: 'Expandable questions and answers' } },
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
              label: 'Questions',
              minRows: 1,
              labels: { singular: 'Question', plural: 'Questions' },
              admin: { components: { RowLabel: '/features/page-builder/admin/row-label#RowLabel' } },
              fields: [
                { name: 'question', type: 'text', required: true },
                { name: 'answer', type: 'richText', required: true },
              ],
            },
          ],
        },
        designTab({
          fields: [
            {
              name: 'layout',
              type: 'select',
              defaultValue: 'split',
              required: true,
              options: [
                { label: 'Split: heading left, questions right', value: 'split' },
                { label: 'Stacked: centred', value: 'stacked' },
              ],
            },
          ],
        }),
      ],
    },
  ],
}
