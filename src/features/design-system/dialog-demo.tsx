'use client'

import { Button, Dialog } from '@/components/ui'
import { useDisclosure } from '@/hooks/use-disclosure'
import { useToast } from '@/hooks/use-toast'

export function DialogDemo() {
  const { open, setOpen, onOpen, onClose } = useDisclosure()
  const { toast } = useToast()

  return (
    <>
      <Button variant="danger" onClick={onOpen}>
        Delete project
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Delete this project?"
        description="This permanently removes the project and its content. This cannot be undone."
        footer={
          <>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                onClose()
                toast({ title: 'Project deleted', tone: 'success' })
              }}
            >
              Delete
            </Button>
          </>
        }
      />
    </>
  )
}
