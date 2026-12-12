'use client'

import { useEffect } from 'react'

import { Container } from '@/components/layout/container'
import { Alert, Button } from '@/components/ui'

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <Container size="sm" className="py-20">
      <Alert
        tone="danger"
        title="Something went wrong"
        action={
          <Button size="sm" variant="outline" onClick={reset}>
            Try again
          </Button>
        }
      >
        {error.digest ? `Reference: ${error.digest}` : 'Please try again in a moment.'}
      </Alert>
    </Container>
  )
}
