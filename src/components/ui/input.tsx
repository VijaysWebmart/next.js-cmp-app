import type { InputHTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

import { fieldBase } from './field-styles'

export type InputProps = InputHTMLAttributes<HTMLInputElement>

export function Input({ className, type = 'text', ...props }: InputProps) {
  return <input type={type} className={cn(fieldBase, 'h-10 py-2', className)} {...props} />
}
