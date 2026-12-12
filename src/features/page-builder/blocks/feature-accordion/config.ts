import type { Block } from 'payload'

import { alignField, designTab, headingFields } from '../../fields/design'
import { iconField } from '../../fields/icon'
import { linkField } from '../../fields/link'

/** "Why choose us": expandable feature list with an image that follows the open item. */
export const FeatureAccordionBlock: Block = {
  slug: 'featureAccordion',
  interfaceName: 'FeatureAccordionBlock',
  labels: { singular: 'Feature accordion', plural: 'Feature accordions' },
  admin: {
    components: { Label: '/features/page-builder/admin/block-row-label#BlockRowLabel' },
    group: 'Content',
    images: {
      thumbnail: { url: '/blocks/feature-accordion.svg', alt: 'Expandable feature list beside a large image' },
    },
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
              label: 'Features',
              minRows: 2,
              maxRows: 6,
              labels: { singular: 'Feature', plural: 'Features' },
              admin: { components: { RowLabel: '/features/page-builder/admin/row-label#RowLabel' } },
              fields: [
                {
                  type: 'row',
                  fields: [{ name: 'title', type: 'text', required: true, admin: { width: '50%' } }, iconField()],
                },
                { name: 'text', type: 'textarea', admin: { rows: 3 } },
                {
                  name: 'media',
                  type: 'upload',
                  label: 'Image',
                  relationTo: 'media',
                  admin: { description: 'Shown while this feature is open. Without one, the previous image stays.' },
                },
                { name: 'enableLink', type: 'checkbox', label: 'Add a "Learn more" link' },
                {
                  ...linkField({ appearance: false }),
                  admin: { hideGutter: true, condition: (_, s) => Boolean(s?.enableLink) },
                },
              ],
            },
          ],
        },
        designTab({
          fields: [
            {
              name: 'mediaPosition',
              type: 'radio',
              label: 'Image side',
              defaultValue: 'right',
              options: [
                { label: 'Left', value: 'left' },
                { label: 'Right', value: 'right' },
              ],
              admin: { layout: 'horizontal' },
            },
            alignField,
          ],
        }),
      ],
    },
  ],
}
