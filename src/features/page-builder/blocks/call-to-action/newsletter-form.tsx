'use client'

import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui'
import { useToast } from '@/hooks/use-toast'

export function NewsletterForm({
  placeholder = 'Enter your email',
  submitLabel = 'Get started',
}: {
  placeholder?: string
  submitLabel?: string
}) {
  const [email, setEmail] = useState('')
  const { toast } = useToast()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email.trim()) return
    toast({
      title: 'Thanks for subscribing',
      description: `We sent next steps to ${email.trim()}.`,
      tone: 'success',
    })
    setEmail('')
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col items-center gap-3 sm:flex-row">
      <label htmlFor="cta-newsletter-email" className="sr-only">
        Email address
      </label>
      <input
        id="cta-newsletter-email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={placeholder}
        className="h-12 w-full rounded-full border bg-surface px-5 text-sm text-foreground shadow-xs placeholder:text-muted-foreground focus:border-primary focus:outline-none sm:flex-1"
      />
      <Button type="submit" size="lg" className="h-12 w-full rounded-full px-7 sm:w-auto">
        {submitLabel}
      </Button>
    </form>
  )
}
