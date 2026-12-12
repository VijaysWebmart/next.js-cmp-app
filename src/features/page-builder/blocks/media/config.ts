import type { Block } from 'payload'

import { designTab } from '../../fields/design'

export const MediaBlock: Block = {
  slug: 'mediaBlock',
  interfaceName: 'MediaBlock',
  labels: { singular: 'Image', plural: 'Images' },
  admin: {
    components: { Label: '/features/page-builder/admin/block-row-label#BlockRowLabel' },
    group: 'Media',
    images: { thumbnail: { url: '/blocks/media.svg', alt: 'A single large image with caption' } },
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            { name: 'media', type: 'upload', label: 'Image', relationTo: 'media', required: true },
            { name: 'caption', type: 'text' },
          ],
        },
        designTab({
          paddingTop: 'md',
          paddingBottom: 'md',
          fields: [
            {
              name: 'size',
              type: 'select',
              defaultValue: 'wide',
              required: true,
              options: [
                { label: 'Reading width', value: 'narrow' },
                { label: 'Wide', value: 'wide' },
                { label: 'Container width', value: 'container' },
                { label: 'Edge to edge', value: 'full' },
              ],
            },
          ],
        }),
      ],
    },
  ],
}
