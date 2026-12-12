'use client'

import { Button } from '@/components/ui'
import { useToast } from '@/hooks/use-toast'

export function ToastDemo() {
  const { toast } = useToast()

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => toast({ title: 'Changes saved', tone: 'success' })}>
        Success toast
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast({
            title: 'Could not publish page',
            description:
              'The server returned an unexpected response while publishing. Check your connection and try again — a longer message should wrap cleanly inside the notification.',
            tone: 'danger',
            duration: 0,
          })
        }
      >
        Persistent error toast
      </Button>
    </div>
  )
}
