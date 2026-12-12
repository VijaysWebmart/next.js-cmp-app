/*
 * Converts between Payload's Lexical JSON and the HTML of a contenteditable element, so the
 * page builder can edit rich text without shipping the full Lexical editor.
 *
 * Supported (matches the editor features enabled in payload.config.ts): paragraphs, H2–H4,
 * bold/italic/underline/strikethrough/code, bullet and numbered lists, quotes, links (custom URLs
 * and links to pages), line breaks, horizontal rules and text alignment.
 */

type Node = { type: string; [key: string]: unknown }
export interface LexicalValue {
  root: { type: 'root'; children: Node[]; direction: 'ltr' | null; format: string; indent: number; version: number }
  [key: string]: unknown
}

const FORMAT = { bold: 1, italic: 2, strikethrough: 4, underline: 8, code: 16 } as const

// ------------------------------------------------------------------ Lexical → HTML

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function alignStyle(node: Node): string {
  const format = node.format
  return typeof format === 'string' && ['center', 'right', 'justify'].includes(format)
    ? ` style="text-align:${format}"`
    : ''
}

function textToHtml(node: Node): string {
  let html = escape(String(node.text ?? ''))
  const format = Number(node.format ?? 0)
  if (format & FORMAT.code) html = `<code>${html}</code>`
  if (format & FORMAT.strikethrough) html = `<s>${html}</s>`
  if (format & FORMAT.underline) html = `<u>${html}</u>`
  if (format & FORMAT.italic) html = `<em>${html}</em>`
  if (format & FORMAT.bold) html = `<strong>${html}</strong>`
  return html
}

function childrenToHtml(node: Node): string {
  return Array.isArray(node.children) ? (node.children as Node[]).map(nodeToHtml).join('') : ''
}

function nodeToHtml(node: Node): string {
  switch (node.type) {
    case 'text':
      return textToHtml(node)
    case 'linebreak':
      return '<br>'
    case 'tab':
      return '\t'
    case 'paragraph':
      return `<p${alignStyle(node)}>${childrenToHtml(node) || '<br>'}</p>`
    case 'heading': {
      const tag = ['h2', 'h3', 'h4'].includes(String(node.tag)) ? String(node.tag) : 'h2'
      return `<${tag}${alignStyle(node)}>${childrenToHtml(node) || '<br>'}</${tag}>`
    }
    case 'quote':
      return `<blockquote>${childrenToHtml(node)}</blockquote>`
    case 'list': {
      const tag = node.listType === 'number' ? 'ol' : 'ul'
      return `<${tag}>${childrenToHtml(node)}</${tag}>`
    }
    case 'listitem':
      return `<li>${childrenToHtml(node)}</li>`
    case 'horizontalrule':
      return '<hr>'
    case 'link':
    case 'autolink': {
      const fields = (node.fields ?? {}) as { linkType?: string; url?: string; newTab?: boolean; doc?: unknown }
      const attrs: string[] = []
      if (fields.linkType === 'internal' && fields.doc && typeof fields.doc === 'object') {
        const doc = fields.doc as { relationTo?: string; value?: unknown }
        const value = doc.value
        const id = typeof value === 'object' && value && 'id' in value ? (value as { id: unknown }).id : value
        const slug = typeof value === 'object' && value && 'slug' in value ? String((value as { slug: unknown }).slug) : ''
        attrs.push(`href="/${escape(slug)}"`, 'data-link-type="internal"')
        attrs.push(`data-relation="${escape(String(doc.relationTo ?? 'pages'))}"`, `data-doc-id="${escape(String(id))}"`)
      } else {
        attrs.push(`href="${escape(fields.url ?? '#')}"`)
      }
      if (fields.newTab) attrs.push('data-new-tab="true"')
      return `<a ${attrs.join(' ')}>${childrenToHtml(node)}</a>`
    }
    default:
      return childrenToHtml(node)
  }
}

export function lexicalToHtml(value: unknown): string {
  const root = (value as LexicalValue | null | undefined)?.root
  if (!root?.children?.length) return '<p><br></p>'
  return root.children.map(nodeToHtml).join('')
}

// ------------------------------------------------------------------ HTML → Lexical

const element = { direction: 'ltr', format: '', indent: 0, version: 1 } as const

function text(value: string, format: number): Node {
  return { type: 'text', text: value, format, detail: 0, mode: 'normal', style: '', version: 1 }
}

const INLINE_FORMAT: Record<string, number> = {
  B: FORMAT.bold,
  STRONG: FORMAT.bold,
  I: FORMAT.italic,
  EM: FORMAT.italic,
  U: FORMAT.underline,
  S: FORMAT.strikethrough,
  STRIKE: FORMAT.strikethrough,
  DEL: FORMAT.strikethrough,
  CODE: FORMAT.code,
}

function alignOf(el: HTMLElement): string {
  const align = el.style?.textAlign
  return align === 'center' || align === 'right' || align === 'justify' ? align : ''
}

function inlineNodes(parent: globalThis.Node, format = 0): Node[] {
  const out: Node[] = []
  parent.childNodes.forEach((child) => {
    if (child.nodeType === 3) {
      const value = (child.textContent ?? '').replace(/ /g, ' ')
      if (!value) return
      const last = out.at(-1)
      if (last?.type === 'text' && last.format === format) last.text = `${String(last.text)}${value}`
      else out.push(text(value, format))
      return
    }
    if (!(child instanceof HTMLElement)) return
    if (child.tagName === 'BR') {
      out.push({ type: 'linebreak', version: 1 })
      return
    }
    if (child.tagName === 'A') {
      const internal = child.dataset.linkType === 'internal'
      const id = child.dataset.docId
      out.push({
        ...element,
        type: 'link',
        version: 3,
        fields: internal
          ? {
              linkType: 'internal',
              newTab: child.dataset.newTab === 'true',
              doc: { relationTo: child.dataset.relation ?? 'pages', value: id && /^\d+$/.test(id) ? Number(id) : id },
            }
          : { linkType: 'custom', url: child.getAttribute('href') ?? '', newTab: child.dataset.newTab === 'true' },
        children: inlineNodes(child, format),
      })
      return
    }
    const bit = INLINE_FORMAT[child.tagName] ?? 0
    const bold = child.style?.fontWeight === 'bold' || Number(child.style?.fontWeight) >= 600 ? FORMAT.bold : 0
    const italic = child.style?.fontStyle === 'italic' ? FORMAT.italic : 0
    out.push(...inlineNodes(child, format | bit | bold | italic))
  })
  // A trailing line break is how browsers keep an empty line open; Lexical does not need it.
  if (out.length > 1 && out.at(-1)?.type === 'linebreak') out.pop()
  return out
}

function listNode(el: HTMLElement): Node {
  const numbered = el.tagName === 'OL'
  const items: Node[] = []
  let index = 1
  el.childNodes.forEach((child) => {
    if (!(child instanceof HTMLElement) || child.tagName !== 'LI') return
    const nested = [...child.children].filter((c) => c.tagName === 'UL' || c.tagName === 'OL') as HTMLElement[]
    const clone = child.cloneNode(true) as HTMLElement
    clone.querySelectorAll(':scope > ul, :scope > ol').forEach((list) => list.remove())
    items.push({ ...element, type: 'listitem', value: index++, children: inlineNodes(clone) })
    for (const list of nested) items.push({ ...element, type: 'listitem', value: index++, children: [listNode(list)] })
  })
  return { ...element, type: 'list', listType: numbered ? 'number' : 'bullet', start: 1, tag: numbered ? 'ol' : 'ul', children: items }
}

function blockNode(el: HTMLElement): Node | null {
  switch (el.tagName) {
    case 'H1':
    case 'H2':
    case 'H3':
    case 'H4':
    case 'H5':
    case 'H6': {
      const level = Math.min(Math.max(Number(el.tagName[1]), 2), 4)
      return { ...element, format: alignOf(el), type: 'heading', tag: `h${level}`, children: inlineNodes(el) }
    }
    case 'UL':
    case 'OL':
      return listNode(el)
    case 'BLOCKQUOTE':
      return { ...element, type: 'quote', children: inlineNodes(el) }
    case 'HR':
      return { type: 'horizontalrule', version: 1 }
    default: {
      const children = inlineNodes(el)
      return { ...element, format: alignOf(el), type: 'paragraph', textFormat: 0, textStyle: '', children }
    }
  }
}

const BLOCK_TAGS = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'BLOCKQUOTE', 'HR'])

export function htmlToLexical(root: HTMLElement): LexicalValue {
  const children: Node[] = []
  let loose: globalThis.Node[] = []
  const flushLoose = () => {
    if (!loose.length) return
    const wrapper = document.createElement('p')
    loose.forEach((node) => wrapper.appendChild(node.cloneNode(true)))
    const paragraph = blockNode(wrapper)
    if (paragraph && (paragraph.children as Node[]).length) children.push(paragraph)
    loose = []
  }
  root.childNodes.forEach((child) => {
    if (child instanceof HTMLElement && BLOCK_TAGS.has(child.tagName)) {
      flushLoose()
      const node = blockNode(child)
      if (node) children.push(node)
    } else {
      loose.push(child)
    }
  })
  flushLoose()
  // An editor holding only an empty paragraph is empty.
  const empty = children.every((node) => node.type === 'paragraph' && !(node.children as Node[]).length)
  return {
    root: { type: 'root', direction: 'ltr', format: '', indent: 0, version: 1, children: empty ? [] : children },
  }
}
