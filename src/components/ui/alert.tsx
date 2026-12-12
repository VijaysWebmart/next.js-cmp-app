import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '@/lib/cn'
import type { Tone } from '@/types/common'

type AlertTone = Exclude<Tone, 'neutral'>

const tones: Record<AlertTone, { className: string; icon: typeof Info }> = {
  info: { className: 'border-info/30 bg-info-subtle text-info', icon: Info },
  success: { className: 'border-success/30 bg-success-subtle text-success', icon: CircleCheck },
  warning: { className: 'border-warning/30 bg-warning-subtle text-warning', icon: TriangleAlert },
  danger: { className: 'border-danger/30 bg-danger-subtle text-danger', icon: CircleAlert },
}

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: AlertTone
  title?: ReactNode
  /** Extra content on the right, e.g. a dismiss button. */
  action?: ReactNode
}

export function Alert({ tone = 'info', title, action, className, children, ...props }: AlertProps) {
  const { className: toneClass, icon: Icon } = tones[tone]
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('flex gap-3 rounded-lg border p-4 text-sm', toneClass, className)}
      {...props}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="grid min-w-0 flex-1 gap-1">
        {title ? <p className="font-semibold break-words">{title}</p> : null}
        {children ? <div className="break-words text-foreground/90">{children}</div> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
