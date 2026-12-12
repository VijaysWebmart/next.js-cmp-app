'use client'

import type { Media, Page } from '@/payload-types'

import { depopulate } from './data'
import type { PageDraft } from './store'

/*
 * Thin client for Payload's REST API. Requests run as the logged-in editor (same-origin
 * auth cookie), so collection access control applies exactly as in /admin.
 */

export interface FieldError {
  path: string
  message: string
}

export class SaveError extends Error {
  constructor(
    message: string,
    readonly fieldErrors: FieldError[] = [],
  ) {
    super(message)
  }
}

async function request<T>(url: string, init: RequestInit): Promise<T> {
  const response = await fetch(url, { credentials: 'include', ...init })
  const body = (await response.json().catch(() => ({}))) as {
    doc?: T
    errors?: { message?: string; data?: { errors?: FieldError[] } }[]
  }
  if (!response.ok) {
    const first = body.errors?.[0]
    if (response.status === 401 || response.status === 403) {
      throw new SaveError('Your session has expired. Log in again in another tab, then retry.')
    }
    throw new SaveError(first?.message ?? `Request failed (${response.status})`, first?.data?.errors ?? [])
  }
  return (body.doc ?? body) as T
}

export type SaveMode = 'autosave' | 'draft' | 'publish'

export function savePage(id: Page['id'], draft: PageDraft, mode: SaveMode): Promise<Page> {
  const query = mode === 'publish' ? '?depth=0' : `?depth=0&draft=true${mode === 'autosave' ? '&autosave=true' : ''}`
  const body = {
    title: draft.title,
    slug: draft.slug,
    meta: depopulate(draft.meta),
    layout: depopulate(draft.layout),
    _status: mode === 'publish' ? 'published' : 'draft',
  }
  return request<Page>(`/api/pages/${id}${query}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export function createPage(title: string): Promise<Page> {
  return request<Page>('/api/pages?draft=true&depth=0', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, layout: [], _status: 'draft' }),
  })
}

export async function listMedia(search: string): Promise<Media[]> {
  const params = new URLSearchParams({ limit: '60', depth: '0', sort: '-createdAt' })
  if (search.trim()) {
    params.set('where[or][0][alt][like]', search.trim())
    params.set('where[or][1][filename][like]', search.trim())
  }
  const response = await fetch(`/api/media?${params}`, { credentials: 'include' })
  if (!response.ok) throw new Error('Could not load the media library.')
  const body = (await response.json()) as { docs: Media[] }
  return body.docs
}

export function uploadMedia(file: File, alt: string): Promise<Media> {
  const form = new FormData()
  form.append('file', file)
  form.append('_payload', JSON.stringify({ alt }))
  return request<Media>('/api/media?depth=0', { method: 'POST', body: form })
}
