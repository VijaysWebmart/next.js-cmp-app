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
