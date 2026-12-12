import type { CollectionConfig } from 'payload'

import { pageBlocks } from '@/features/page-builder/blocks'
import { getPreviewPath, pagePath } from '@/features/pages/paths'

import { slugField } from './fields/slug'
import { revalidatePage, revalidatePageDelete } from './hooks/revalidate-page'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    listSearchableFields: ['title', 'slug'],
    description: 'Build pages from sections. Use the slug "home" for the homepage.',
    components: {
      beforeList: ['/features/builder/admin/open-builder#BuilderBanner'],
      edit: { beforeDocumentControls: ['/features/builder/admin/open-builder#OpenBuilderButton'] },
    },
    livePreview: {
      url: ({ data }) => getPreviewPath(pagePath(typeof data?.slug === 'string' ? data.slug : '')),
    },
    preview: (doc) => getPreviewPath(pagePath(typeof doc?.slug === 'string' ? doc.slug : '')),
  },
  versions: {
    drafts: {
      autosave: { interval: 800 },
      schedulePublish: false,
    },
    maxPerDoc: 50,
  },
  access: {
    // Public visitors only see published pages; logged-in users see drafts too.
    read: ({ req: { user } }) => (user ? true : { _status: { equals: 'published' } }),
  },
  hooks: {
    afterChange: [revalidatePage],
    afterDelete: [revalidatePageDelete],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      maxLength: 120,
      admin: { description: 'Shown in the browser tab and in search results (unless overridden in SEO).' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Page builder',
          description:
            'Add sections with "Add Section". Drag to reorder, use the ⋯ menu to duplicate or remove, and open the Live Preview to see changes as you type.',
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              label: 'Sections',
              labels: { singular: 'Section', plural: 'Sections' },
              blocks: pageBlocks,
              admin: { initCollapsed: true },
            },
          ],
        },
        {
          name: 'meta',
          label: 'SEO',
          description: 'How this page appears in Google and when shared on social media.',
          fields: [
            {
              name: 'title',
              type: 'text',
              label: 'SEO title',
              maxLength: 70,
              admin: { description: 'Defaults to the page title. Aim for 50–60 characters.' },
            },
            {
              name: 'description',
              type: 'textarea',
              label: 'Meta description',
              maxLength: 160,
              admin: { description: 'Aim for 120–155 characters.', rows: 3 },
            },
            {
              name: 'image',
              type: 'upload',
              label: 'Social share image',
              relationTo: 'media',
              admin: { description: 'Recommended 1200 × 630.' },
            },
            {
              name: 'noIndex',
              type: 'checkbox',
              label: 'Hide this page from search engines',
            },
          ],
        },
      ],
    },
    slugField(),
  ],
}
