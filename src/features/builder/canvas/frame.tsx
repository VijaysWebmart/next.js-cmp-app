'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/**
 * Renders children inside a same-origin iframe, so the page's CSS media queries respond to the
 * frame width (true mobile/tablet preview) and editor styles never leak into the page.
 * Stylesheets are mirrored from the parent document and kept in sync (HMR in development).
 */
export function Frame({
  title,
  className,
  children,
  onDocument,
}: {
  title: string
  className?: string
  children: ReactNode
  onDocument?: (doc: Document | null) => void
}) {
  const ref = useRef<HTMLIFrameElement>(null)
  const [mount, setMount] = useState<HTMLElement | null>(null)

  useEffect(() => {
    const iframe = ref.current
    const doc = iframe?.contentDocument
    if (!iframe || !doc) return

    doc.open()
    doc.write('<!DOCTYPE html><html><head><meta charset="utf-8"></head><body></body></html>')
    doc.close()

    const base = doc.createElement('base')
    base.href = `${window.location.origin}/`
    base.target = '_self'
    doc.head.appendChild(base)

    const syncAttributes = () => {
      doc.documentElement.className = document.documentElement.className
      doc.documentElement.lang = document.documentElement.lang
      const theme = document.documentElement.dataset.theme
      if (theme) doc.documentElement.dataset.theme = theme
    }

    const syncStyles = () => {
      doc.head.querySelectorAll('[data-mirrored]').forEach((node) => node.remove())
      document.head.querySelectorAll('link[rel="stylesheet"], style').forEach((node) => {
        const clone = node.cloneNode(true) as HTMLElement
        clone.setAttribute('data-mirrored', '')
        doc.head.appendChild(clone)
      })
    }

    syncAttributes()
    syncStyles()
    const observer = new MutationObserver(syncStyles)
    observer.observe(document.head, { childList: true, subtree: true, characterData: true })

    doc.body.className = 'flex min-h-dvh flex-col bg-background text-foreground antialiased'
    setMount(doc.body)
    onDocument?.(doc)

    return () => {
      observer.disconnect()
      onDocument?.(null)
      setMount(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- set up once per iframe
  }, [])

  return (
    <iframe ref={ref} title={title} className={className}>
      {mount ? createPortal(children, mount) : null}
    </iframe>
  )
}
