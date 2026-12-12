import { Eye } from 'lucide-react'

/** Shown to editors while draft mode is on, so they know they are not seeing the live site. */
export function PreviewBanner({ path }: { path: string }) {
  return (
    <div className="scheme-dark sticky top-0 z-50 border-b">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-sm sm:px-6 lg:px-8">
        <p className="flex items-center gap-2">
          <Eye aria-hidden="true" className="size-4 text-primary" />
          Previewing the latest draft
        </p>
        <a
          href={`/next/exit-preview?path=${encodeURIComponent(path)}`}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Exit preview
        </a>
      </div>
    </div>
  )
}
