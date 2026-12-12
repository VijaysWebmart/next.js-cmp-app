'use client'

import { X } from 'lucide-react'
import { createContext, useCallback, useMemo, useRef, useState, type ReactNode } from 'react'

import { cn } from '@/lib/cn'
import type { Tone } from '@/types/common'

export interface ToastOptions {
  title: string
  description?: string
  tone?: Tone
  /** Milliseconds before auto-dismiss. 0 keeps it until dismissed. Default 5000. */
  duration?: number
}

interface ToastItem extends ToastOptions {
  id: number
}

export interface ToastContextValue {
  toast: (options: ToastOptions) => number
  dismiss: (id: number) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)

const toneBar: Record<Tone, string> = {
  neutral: 'before:bg-muted-foreground',
  info: 'before:bg-info',
  success: 'before:bg-success',
  warning: 'before:bg-warning',
  danger: 'before:bg-danger',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const toast = useCallback(
    ({ duration = 5000, tone = 'neutral', ...options }: ToastOptions) => {
      const id = ++nextId.current
      setToasts((current) => [...current.slice(-4), { id, tone, duration, ...options }])
      if (duration > 0) window.setTimeout(() => dismiss(id), duration)
      return id
    },
    [dismiss],
  )

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <section
        aria-label="Notifications"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2 sm:inset-x-auto sm:right-4 sm:w-96"
      >
        {toasts.map(({ id, title, description, tone = 'neutral' }) => (
          <div
            key={id}
            className={cn(
              'pointer-events-auto relative flex w-full gap-3 overflow-hidden rounded-lg border bg-surface p-4 pl-5 text-sm shadow-lg animate-slide-up before:absolute before:inset-y-0 before:left-0 before:w-1',
              toneBar[tone],
            )}
          >
            <div className="grid min-w-0 flex-1 gap-1">
              <p className="font-semibold break-words">{title}</p>
              {description ? <p className="text-muted-foreground break-words">{description}</p> : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(id)}
              className="-m-1 h-fit rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Dismiss notification"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        ))}
      </section>
    </ToastContext.Provider>
  )
}
