import type { Block } from 'payload'

import { designTab } from '../../fields/design'
import { linksField } from '../../fields/link'

export const CallToActionBlock: Block = {
  slug: 'callToAction',
  interfaceName: 'CallToActionBlock',
  labels: { singular: 'Call to action', plural: 'Calls to action' },
  admin: {
    components: { Label: '/features/page-builder/admin/block-row-label#BlockRowLabel' },
    group: 'Marketing',
    images: { thumbnail: { url: '/blocks/call-to-action.svg', alt: 'Highlighted banner with buttons' } },
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            { name: 'heading', type: 'text', required: true },
            { name: 'text', type: 'textarea', admin: { rows: 2 } },
            {
              name: 'checklist',
              type: 'array',
              label: 'Checklist / highlights',
              maxRows: 6,
              labels: { singular: 'Point', plural: 'Points' },
              admin: {
                description: 'Shown on the right in Checklist banner, or below the form in Newsletter.',
                initCollapsed: true,
                components: { RowLabel: '/features/page-builder/admin/row-label#RowLabel' },
              },
              fields: [{ name: 'text', type: 'text', required: true }],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'emailPlaceholder',
                  type: 'text',
                  label: 'Email placeholder (Newsletter)',
                  defaultValue: 'Enter your email',
                  admin: { width: '50%' },
                },
                {
                  name: 'submitLabel',
                  type: 'text',
                  label: 'Submit label (Newsletter)',
                  defaultValue: 'Get started',
                  admin: { width: '50%' },
                },
              ],
            },
            linksField(),
          ],
        },
        designTab({
          paddingTop: 'md',
          paddingBottom: 'lg',
          fields: [
            {
              name: 'style',
              type: 'select',
              defaultValue: 'banner',
              required: true,
              options: [
                { label: 'Banner: brand-coloured panel', value: 'banner' },
                { label: 'Checklist banner: split with points', value: 'checklistBanner' },
                { label: 'Newsletter: email capture split', value: 'newsletter' },
                { label: 'Split: text left, buttons right', value: 'split' },
                { label: 'Simple: centred text', value: 'simple' },
              ],
            },
          ],
        }),
      ],
    },
  ],
}
