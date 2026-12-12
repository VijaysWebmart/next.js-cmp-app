import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import {
  type JSXConvertersFunction,
  LinkJSXConverter,
  RichText as LexicalRichText,
} from '@payloadcms/richtext-lexical/react'

import { pagePath } from '@/features/pages/paths'
import { cn } from '@/lib/cn'

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({
    internalDocToHref: ({ linkNode }) => {
      const value = linkNode.fields.doc?.value
      return typeof value === 'object' && value && 'slug' in value ? pagePath(String(value.slug)) : '#'
    },
  }),
})

export interface RichTextProps {
  data: SerializedEditorState | null | undefined
  className?: string
  size?: 'sm' | 'md'
}

/** Renders Lexical rich text with the site's typography (.prose). */
export function RichText({ data, className, size = 'md' }: RichTextProps) {
  if (!data?.root?.children?.length) return null
  return (
    <LexicalRichText
      data={data}
      converters={converters}
      className={cn('prose', size === 'sm' && 'prose-sm', className)}
    />
  )
}

/** Flattens rich text into plain text (used for FAQ structured data). */
export function richTextToPlainText(data: SerializedEditorState | null | undefined): string {
  const parts: string[] = []
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    const record = node as { text?: unknown; children?: unknown[]; type?: string }
    if (typeof record.text === 'string') parts.push(record.text)
    if (Array.isArray(record.children)) {
      record.children.forEach(walk)
      if (record.type === 'paragraph' || record.type === 'heading' || record.type === 'listitem') parts.push(' ')
    }
  }
  walk(data?.root)
  return parts.join('').replace(/\s+/g, ' ').trim()
}
