'use client'

import { useState } from 'react'

import { Button } from '@/components/ui'

export function LoadingButtonDemo() {
  const [loading, setLoading] = useState(false)

  return (
    <Button
      loading={loading}
      onClick={() => {
        setLoading(true)
        window.setTimeout(() => setLoading(false), 1500)
      }}
    >
      {loading ? 'Saving…' : 'Save changes'}
    </Button>
  )
}
