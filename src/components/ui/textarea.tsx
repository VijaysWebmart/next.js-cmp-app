import type { TextareaHTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

import { fieldBase } from './field-styles'

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>

export function Textarea({ className, rows = 4, ...props }: TextareaProps) {
  return <textarea rows={rows} className={cn(fieldBase, 'min-h-20 py-2', className)} {...props} />
}
