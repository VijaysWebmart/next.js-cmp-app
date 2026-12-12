import { FileQuestion } from 'lucide-react'
import Link from 'next/link'

import { Container } from '@/components/layout/container'
import { EmptyState } from '@/components/shared/empty-state'
import { buttonVariants } from '@/components/ui'

export default function NotFound() {
  return (
    <Container size="sm" className="py-20">
      <EmptyState
        icon={FileQuestion}
        title="Page not found"
        description="The page you are looking for does not exist or has been moved."
        action={
          <Link href="/" className={buttonVariants({ variant: 'outline' })}>
            Back to home
          </Link>
        }
      />
    </Container>
  )
}
