import { Info, Plus, Search } from 'lucide-react'
import type { Metadata } from 'next'

import { Container } from '@/components/layout/container'
import { Sidebar } from '@/components/layout/sidebar'
import { DataList } from '@/components/shared/data-list'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { Section } from '@/components/shared/section'
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  FormField,
  Input,
  Select,
  Skeleton,
  Spinner,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
  Tooltip,
} from '@/components/ui'
import { DialogDemo } from '@/features/design-system/dialog-demo'
import { LoadingButtonDemo } from '@/features/design-system/loading-button-demo'
import { sampleRows, statusTone } from '@/features/design-system/sample-data'
import { ToastDemo } from '@/features/design-system/toast-demo'
import { formatDate } from '@/lib/format'

export const metadata: Metadata = {
  title: 'Design system',
  description: 'Reusable UI components, tokens and states.',
  robots: { index: false },
}

const sections = [
  { title: 'Buttons', href: '#buttons' },
  { title: 'Forms', href: '#forms' },
  { title: 'Cards', href: '#cards' },
  { title: 'Feedback', href: '#feedback' },
  { title: 'Overlays', href: '#overlays' },
  { title: 'Data', href: '#data' },
  { title: 'Loading & empty', href: '#states' },
]

export default function DesignSystemPage() {
  return (
    <Container className="py-12">
      <PageHeader
        eyebrow="Component library"
        title="Design system"
        description="Every component uses shared design tokens, supports light and dark mode, and is keyboard accessible."
      />
      <div className="mt-10 grid gap-10 lg:grid-cols-[12rem_minmax(0,1fr)]">
        <Sidebar label="On this page" items={sections} className="lg:sticky lg:top-24 lg:self-start" />

        <div className="grid min-w-0 gap-16">
          <Section id="buttons" title="Buttons" description="Variants, sizes and states.">
            <div className="flex flex-wrap items-center gap-2">
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
              <Button variant="link">Link</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
              <Button size="icon" variant="outline" aria-label="Add item">
                <Plus aria-hidden="true" />
              </Button>
              <Button disabled>Disabled</Button>
              <LoadingButtonDemo />
            </div>
          </Section>

          <Section id="forms" title="Forms" description="Labels, hints and errors are wired up with ARIA automatically.">
            <form className="grid max-w-xl gap-5" aria-label="Example form">
              <FormField id="ds-name" label="Full name" hint="As it should appear on your profile." required>
                {(field) => <Input {...field} autoComplete="name" placeholder="Jane Doe" />}
              </FormField>
              <FormField id="ds-email" label="Email" error="Enter a valid email address.">
                {(field) => <Input {...field} type="email" defaultValue="not-an-email" />}
              </FormField>
              <FormField id="ds-role" label="Role">
                {(field) => (
                  <Select
                    {...field}
                    placeholder="Choose a role"
                    options={[
                      { value: 'editor', label: 'Editor' },
                      { value: 'admin', label: 'Administrator' },
                      { value: 'viewer', label: 'Viewer (read-only)', disabled: true },
                    ]}
                  />
                )}
              </FormField>
              <FormField id="ds-bio" label="Bio">
                {(field) => <Textarea {...field} placeholder="A few words about yourself" />}
              </FormField>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input aria-label="Search" type="search" placeholder="Search…" className="pl-9" />
              </div>
              <Checkbox
                id="ds-terms"
                label="Email me product updates"
                description="At most one email a month. Unsubscribe any time."
              />
              <Input aria-label="Disabled input" disabled defaultValue="Disabled input" />
            </form>
          </Section>

          <Section id="cards" title="Cards" description="With full, long and missing content.">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle>Short title</CardTitle>
                  <CardDescription>A concise description.</CardDescription>
                </CardHeader>
                <CardContent>Card body content.</CardContent>
                <CardFooter>
                  <Button size="sm">Action</Button>
                  <Button size="sm" variant="ghost">
                    Cancel
                  </Button>
                </CardFooter>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>
                    An unusually long card title that keeps going to check wrapping behaviour across breakpoints
                  </CardTitle>
                  <CardDescription>
                    Supercalifragilisticexpialidocious-unbroken-strings-should-wrap-without-overflowing-the-card.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  Longer body copy demonstrates how cards in the same row stretch to equal height while the footer
                  stays aligned at the bottom.
                </CardContent>
                <CardFooter>
                  <Badge tone="info">Long content</Badge>
                </CardFooter>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>No description</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">Optional parts are simply omitted.</CardContent>
              </Card>
            </div>
          </Section>

          <Section id="feedback" title="Feedback" description="Alerts, badges and toast notifications.">
            <div className="grid gap-3">
              <Alert tone="info" title="Heads up">
                A new version of the CMS is available.
              </Alert>
              <Alert tone="success" title="Page published" />
              <Alert tone="warning">Warning without a title.</Alert>
              <Alert tone="danger" title="Publishing failed">
                The page could not be saved. Your changes are kept locally.
              </Alert>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge>Neutral</Badge>
              <Badge tone="info">Info</Badge>
              <Badge tone="success">Success</Badge>
              <Badge tone="warning">Warning</Badge>
              <Badge tone="danger">Danger</Badge>
            </div>
            <ToastDemo />
          </Section>

          <Section id="overlays" title="Overlays" description="Native dialog and an accessible tooltip.">
            <div className="flex flex-wrap items-center gap-4">
              <DialogDemo />
              <Tooltip content="Tooltips appear on hover and keyboard focus, and close with Escape.">
                <Button variant="outline" size="icon" aria-label="More information">
                  <Info aria-hidden="true" />
                </Button>
              </Tooltip>
            </div>
          </Section>

          <Section id="data" title="Data" description="Responsive table and description list.">
            <Table scrollLabel="Pages">
              <TableCaption>Recently edited pages</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sampleRows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="min-w-56 font-medium">{row.title}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {row.author ?? <span className="text-muted-foreground">Unassigned</span>}
                    </TableCell>
                    <TableCell>
                      <Badge tone={statusTone[row.status]} className="capitalize">
                        {row.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatDate(row.updatedAt) || '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <DataList
              items={[
                { label: 'Title', value: 'Home' },
                { label: 'Slug', value: '/home' },
                { label: 'Excerpt', value: null },
                { label: 'Last published', value: formatDate('2026-11-28T10:00:00Z') },
              ]}
            />
          </Section>

          <Section id="states" title="Loading & empty states">
            <div className="flex items-center gap-4">
              <Spinner size="sm" />
              <Spinner />
              <Spinner size="lg" />
            </div>
            <div role="status" aria-busy="true" aria-label="Loading content" className="grid gap-3">
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
            <EmptyState
              title="No pages yet"
              description="Create your first page in the CMS and it will appear here."
              action={<Button variant="outline">Create page</Button>}
            />
          </Section>
        </div>
      </div>
    </Container>
  )
}
