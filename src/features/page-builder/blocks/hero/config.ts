import type { Block } from 'payload'

import { designTab } from '../../fields/design'
import { linksField } from '../../fields/link'

export const HeroBlock: Block = {
  slug: 'hero',
  interfaceName: 'HeroBlock',
  labels: { singular: 'Hero', plural: 'Heroes' },
  admin: {
    components: { Label: '/features/page-builder/admin/block-row-label#BlockRowLabel' },
    group: 'Page headers',
    images: { thumbnail: { url: '/blocks/hero.svg', alt: 'Hero section with heading, text and buttons' } },
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'eyebrow',
              type: 'text',
              admin: { description: 'Short label above the heading, e.g. "New in 2026".' },
            },
            {
              name: 'heading',
              type: 'text',
              required: true,
              admin: { description: 'The main page title (H1). Use one hero per page.' },
            },
            { name: 'text', type: 'textarea', label: 'Supporting text', admin: { rows: 3 } },
            linksField(),
            {
              name: 'media',
              type: 'upload',
              label: 'Image',
              relationTo: 'media',
              admin: {
                description: 'Used by the Split, Centred and Background layouts.',
                condition: (_, siblingData) => siblingData?.design?.layout !== 'minimal',
              },
            },
            {
              name: 'quote',
              type: 'group',
              label: 'Customer quote',
              admin: {
                description: 'Optional social proof under the buttons.',
                condition: (_, siblingData) => siblingData?.design?.layout !== 'minimal',
              },
              fields: [
                { name: 'text', type: 'textarea', label: 'Quote', admin: { rows: 2 } },
                {
                  type: 'row',
                  fields: [
                    { name: 'author', type: 'text', admin: { width: '50%', placeholder: 'Name, role' } },
                    { name: 'avatar', type: 'upload', relationTo: 'media', label: 'Photo', admin: { width: '50%' } },
                  ],
                },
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
                { label: 'Split: text and image side by side', value: 'split' },
                { label: 'Centred: text centred, image below', value: 'centered' },
                { label: 'Background: text over a full-width image', value: 'background' },
                { label: 'Minimal: title and intro for inner pages', value: 'minimal' },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'mediaPosition',
                  type: 'radio',
                  label: 'Image side',
                  defaultValue: 'right',
                  options: [
                    { label: 'Right', value: 'right' },
                    { label: 'Left', value: 'left' },
                  ],
                  admin: { layout: 'horizontal', width: '50%', condition: (_, s) => s?.layout === 'split' },
                },
                {
                  name: 'height',
                  type: 'radio',
                  defaultValue: 'auto',
                  options: [
                    { label: 'Fit content', value: 'auto' },
                    { label: 'Tall', value: 'tall' },
                  ],
                  admin: { layout: 'horizontal', width: '50%', condition: (_, s) => s?.layout === 'background' },
                },
              ],
            },
          ],
        }),
      ],
    },
  ],
}
