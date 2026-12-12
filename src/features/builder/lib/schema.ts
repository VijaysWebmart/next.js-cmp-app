import type { Block, Field } from 'payload'

import { pageBlocks } from '@/features/page-builder/blocks'

/*
 * Reads the Payload block configs (the single source of truth for every section) and splits
 * each one into the inspector's "Content" and "Settings" tabs. Client-safe: the configs only
 * import types from `payload`.
 */

export interface BlockMeta {
  slug: string
  label: string
  group: string
  thumbnail?: string
  description?: string
  /** Fields stored at the block's top level (the "Content" tab). */
  contentFields: Field[]
  /** Fields stored under `design` (the "Settings" tab). */
  designFields: Field[]
}

function label(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback
}

function splitFields(block: Block): Pick<BlockMeta, 'contentFields' | 'designFields'> {
  const contentFields: Field[] = []
  const designFields: Field[] = []
  for (const field of block.fields) {
    if (field.type !== 'tabs') {
      contentFields.push(field)
      continue
    }
    for (const tab of field.tabs) {
      if ('name' in tab && tab.name === 'design') designFields.push(...tab.fields)
      else if ('name' in tab && tab.name) contentFields.push({ type: 'group', name: tab.name, label: tab.label, fields: tab.fields } as Field)
      else contentFields.push(...tab.fields)
    }
  }
  return { contentFields, designFields }
}

export const BLOCKS: BlockMeta[] = pageBlocks.map((block) => {
  const thumbnail = block.admin?.images?.thumbnail
  return {
    slug: block.slug,
    label: label(block.labels?.singular, block.slug),
    group: label(block.admin?.group, 'Sections'),
    thumbnail: typeof thumbnail === 'string' ? thumbnail : thumbnail?.url,
    description: typeof thumbnail === 'object' ? thumbnail?.alt : undefined,
    ...splitFields(block),
  }
})

export const BLOCKS_BY_SLUG = new Map(BLOCKS.map((block) => [block.slug, block]))

export const BLOCK_GROUPS = [...new Set(BLOCKS.map((block) => block.group))]

/** Field config + the keys it occupies in the data (rows, collapsibles and unnamed tabs are transparent). */
export function hasName(field: Field): field is Field & { name: string } {
  return 'name' in field && typeof field.name === 'string' && field.name.length > 0
}

/** Default value for a list of fields, following Payload's rules for nesting. */
export function defaultsFor(fields: Field[]): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const field of fields) {
    switch (field.type) {
      case 'row':
      case 'collapsible':
        Object.assign(result, defaultsFor(field.fields))
        break
      case 'tabs':
        for (const tab of field.tabs) {
          if ('name' in tab && tab.name) result[tab.name] = defaultsFor(tab.fields)
          else Object.assign(result, defaultsFor(tab.fields))
        }
        break
      case 'group':
        if (hasName(field)) result[field.name] = defaultsFor(field.fields)
        else Object.assign(result, defaultsFor(field.fields))
        break
      case 'array': {
        const rows = field.minRows ?? 0
        result[field.name] = Array.from({ length: rows }, () => defaultsFor(field.fields))
        break
      }
      default:
        if (hasName(field) && 'defaultValue' in field && typeof field.defaultValue !== 'function') {
          result[field.name] = field.defaultValue
        }
    }
  }
  return result
}

/** A new, empty section of the given type with all defaults applied. */
export function blankBlock(slug: string): Record<string, unknown> {
  const meta = BLOCKS_BY_SLUG.get(slug)
  if (!meta) throw new Error(`Unknown block "${slug}"`)
  return {
    blockType: slug,
    ...defaultsFor(meta.contentFields),
    design: defaultsFor(meta.designFields),
  }
}
