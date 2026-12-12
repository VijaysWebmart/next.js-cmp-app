/**
 * Tiny builders for Lexical rich-text JSON, used by sample content and the seed script.
 * Output matches what the Payload editor stores.
 */
type LexicalNode = { type: string; version: number; [key: string]: unknown }

export interface RichTextValue {
  root: {
    type: string
    children: LexicalNode[]
    direction: 'ltr' | 'rtl' | null
    format: 'left' | 'start' | 'center' | 'right' | 'end' | 'justify' | ''
    indent: number
    version: number
  }
  [key: string]: unknown
}

const FORMAT = { bold: 1, italic: 2 } as const

function text(value: string, format = 0): LexicalNode {
  return { type: 'text', text: value, format, detail: 0, mode: 'normal', style: '', version: 1 }
}

type Inline = string | LexicalNode
const inline = (children: Inline[]) => children.map((child) => (typeof child === 'string' ? text(child) : child))

const element = { direction: 'ltr', format: '', indent: 0, version: 1 } as const

export const bold = (value: string) => text(value, FORMAT.bold)
export const italic = (value: string) => text(value, FORMAT.italic)

export const link = (label: string, url: string): LexicalNode => ({
  ...element,
  type: 'link',
  version: 3,
  fields: { linkType: 'custom', url, newTab: false },
  children: [text(label)],
})

export const p = (...children: Inline[]): LexicalNode => ({
  ...element,
  type: 'paragraph',
  textFormat: 0,
  textStyle: '',
  children: inline(children),
})

export const h2 = (value: string): LexicalNode => ({ ...element, type: 'heading', tag: 'h2', children: [text(value)] })
export const h3 = (value: string): LexicalNode => ({ ...element, type: 'heading', tag: 'h3', children: [text(value)] })

export const ul = (...items: Inline[][]): LexicalNode => ({
  ...element,
  type: 'list',
  listType: 'bullet',
  tag: 'ul',
  start: 1,
  children: items.map((children, index) => ({
    ...element,
    type: 'listitem',
    value: index + 1,
    children: inline(children),
  })),
})

export const quote = (value: string): LexicalNode => ({ ...element, type: 'quote', children: [text(value)] })

export function richText(...children: LexicalNode[]): RichTextValue {
  return { root: { type: 'root', direction: 'ltr', format: '', indent: 0, version: 1, children } }
}
