/*
 * Immutable data helpers for the page builder: path get/set, fresh row ids and turning
 * populated documents back into ids before saving.
 */

export type Path = (string | number)[]
type Json = unknown

/** 24-char hex id, the same shape Payload generates for array and block rows. */
export function newId(): string {
  const bytes = new Uint8Array(12)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Populated documents (media, pages) carry timestamps; array/block rows never do. */
export function isDocument(value: unknown): value is Record<string, unknown> & { id: string | number } {
  return isRecord(value) && 'id' in value && 'createdAt' in value && 'updatedAt' in value
}

export function getAt(source: Json, path: Path): Json {
  let current = source
  for (const key of path) {
    if (current === null || current === undefined) return undefined
    current = (current as Record<string | number, Json>)[key]
  }
  return current
}

export function setAt<T>(source: T, path: Path, value: Json): T {
  if (!path.length) return value as T
  const [key, ...rest] = path as [string | number, ...Path]
  const container: Json = source ?? (typeof key === 'number' ? [] : {})
  const child = (container as Record<string | number, Json>)[key]
  const next = setAt(child, rest, value)
  if (Array.isArray(container)) {
    const copy = [...container]
    copy[key as number] = next
    return copy as T
  }
  return { ...(container as Record<string, Json>), [key]: next } as T
}

/** Deep copy that gives every array/block row a new id (needed when duplicating or inserting). */
export function withFreshIds<T>(value: T): T {
  if (Array.isArray(value)) return value.map((item) => withFreshIds(item)) as T
  if (!isRecord(value)) return value
  if (isDocument(value)) return value
  const copy: Record<string, unknown> = {}
  for (const [key, child] of Object.entries(value)) copy[key] = withFreshIds(child)
  if ('blockType' in value || 'id' in value) copy.id = newId()
  return copy as T
}

/** Replaces populated documents with their ids, the shape Payload's REST API expects. */
export function depopulate(value: Json): Json {
  if (Array.isArray(value)) return value.map(depopulate)
  if (!isRecord(value)) return value
  if (isDocument(value)) return value.id
  const copy: Record<string, unknown> = {}
  for (const [key, child] of Object.entries(value)) copy[key] = depopulate(child)
  return copy
}

export function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length || from === to) return items
  const copy = [...items]
  const [item] = copy.splice(from, 1)
  copy.splice(to, 0, item as T)
  return copy
}
