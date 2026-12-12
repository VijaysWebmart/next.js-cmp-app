'use client'

import { Check, ImagePlus, Search, Trash2, Upload } from 'lucide-react'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'

import { Button, Dialog, Input, Spinner } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { Media } from '@/payload-types'

import { listMedia, SaveError, uploadMedia } from '../lib/api'
import { isDocument } from '../lib/data'
import { FieldShell } from './controls'

const ACCEPT = 'image/png,image/jpeg,image/webp,image/avif,image/gif'

const thumbOf = (media: Media) => media.sizes?.thumbnail?.url || media.url || ''

function altFromFile(name: string) {
  return name
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Image field: preview, change (library or upload) and remove. */
export function MediaField({
  label,
  required,
  description,
  error,
  value,
  onChange,
}: {
  label: string
  required?: boolean
  description?: string
  error?: string
  value: unknown
  onChange: (value: Media | null) => void
}) {
  const [open, setOpen] = useState(false)
  const media = isDocument(value) ? (value as unknown as Media) : null

  return (
    <FieldShell label={label} required={required} description={description} error={error}>
      {media ? (
        <div className="group relative overflow-hidden rounded-lg border bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary upload */}
          <img src={thumbOf(media)} alt={media.alt} className="aspect-[16/10] w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/60 to-transparent px-3 pt-6 pb-2 text-xs text-white">
            {media.alt}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn(
            'flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary',
            error && 'border-danger',
          )}
        >
          <ImagePlus aria-hidden="true" className="size-6" />
          Choose an image
        </button>
      )}
      {media ? (
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" className="flex-1 border-dashed" onClick={() => setOpen(true)}>
            <Upload aria-hidden="true" /> Change image
          </Button>
          {!required ? (
            <Button type="button" variant="ghost" size="sm" aria-label="Remove image" title="Remove image" onClick={() => onChange(null)}>
              <Trash2 aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      ) : null}
      <MediaLibrary
        open={open}
        onOpenChange={setOpen}
        selectedId={media?.id}
        onSelect={(selected) => {
          onChange(selected)
          setOpen(false)
        }}
      />
    </FieldShell>
  )
}

function MediaLibrary({
  open,
  onOpenChange,
  selectedId,
  onSelect,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  selectedId?: number
  onSelect: (media: Media) => void
}) {
  const [items, setItems] = useState<Media[] | null>(null)
  const [search, setSearch] = useState('')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [pending, setPending] = useState<File | null>(null)
  const [alt, setAlt] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const altId = useId()
  const previewUrl = useMemo(() => (pending ? URL.createObjectURL(pending) : null), [pending])
  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  const load = useCallback(async (query: string) => {
    setLoadError(null)
    try {
      setItems(await listMedia(query))
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Could not load images.')
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => void load(search), search ? 250 : 0)
    return () => window.clearTimeout(timer)
  }, [open, search, load])

  const choose = (file: File | undefined) => {
    if (!file) return
    setPending(file)
    setAlt(altFromFile(file.name))
    setUploadError(null)
  }

  const upload = async () => {
    if (!pending || !alt.trim()) return
    setUploading(true)
    setUploadError(null)
    try {
      const media = await uploadMedia(pending, alt.trim())
      setPending(null)
      onSelect(media)
      void load(search)
    } catch (error) {
      setUploadError(error instanceof SaveError ? error.message : 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Choose an image"
      description="Pick from the media library or upload a new image (PNG, JPEG, WebP, AVIF or GIF)."
      className="max-w-3xl"
    >
      {pending ? (
        <div className="space-y-4">
          <div className="flex gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- local file preview */}
            <img src={previewUrl ?? undefined} alt="" className="size-28 rounded-lg border object-cover" />
            <div className="flex-1 space-y-2">
              <FieldShell
                label="Describe the image"
                htmlFor={altId}
                required
                description="Alt text is read by screen readers and search engines, e.g. “Stylist cutting a client’s hair”."
                error={uploadError ?? undefined}
              >
                <Input id={altId} value={alt} onChange={(event) => setAlt(event.target.value)} autoFocus />
              </FieldShell>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setPending(null)} disabled={uploading}>
              Back
            </Button>
            <Button type="button" onClick={upload} loading={uploading} disabled={!alt.trim()}>
              Upload and use
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search aria-hidden="true" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                aria-label="Search images"
                placeholder="Search images"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="pl-9"
              />
            </div>
            <Button type="button" onClick={() => fileInput.current?.click()}>
              <Upload aria-hidden="true" /> Upload
            </Button>
            <input
              ref={fileInput}
              type="file"
              accept={ACCEPT}
              className="sr-only"
              tabIndex={-1}
              onChange={(event) => {
                choose(event.target.files?.[0])
                event.target.value = ''
              }}
            />
          </div>
          <div
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setDragging(false)
              choose(event.dataTransfer.files[0])
            }}
            className={cn(
              'max-h-[55vh] min-h-48 overflow-y-auto rounded-lg border-2 border-dashed border-transparent p-1',
              dragging && 'border-primary bg-primary/5',
            )}
          >
            {loadError ? (
              <p className="p-6 text-center text-sm text-danger">{loadError}</p>
            ) : !items ? (
              <div className="flex justify-center p-10">
                <Spinner />
              </div>
            ) : items.length === 0 ? (
              <p className="p-10 text-center text-sm text-muted-foreground">
                {search ? 'No images match your search.' : 'No images yet. Upload one or drop a file here.'}
              </p>
            ) : (
              <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(item)}
                      className={cn(
                        'group relative block w-full overflow-hidden rounded-lg border bg-muted text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                        item.id === selectedId && 'ring-2 ring-primary',
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
                      <img src={thumbOf(item)} alt="" loading="lazy" className="aspect-square w-full object-cover transition-transform group-hover:scale-105" />
                      <span className="block truncate px-2 py-1.5 text-xs">{item.alt}</span>
                      {item.id === selectedId ? (
                        <span className="absolute top-1.5 right-1.5 rounded-full bg-primary p-1 text-primary-foreground">
                          <Check aria-hidden="true" className="size-3" />
                        </span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="text-xs text-muted-foreground">Tip: drag an image file onto the grid to upload it.</p>
        </div>
      )}
    </Dialog>
  )
}
