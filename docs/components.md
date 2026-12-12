# Component library

Live showcase: **`/design-system`** (not indexed by search engines).

## Rules

- Style with **semantic tokens** only (`bg-surface`, `text-muted-foreground`, `border-input`, `bg-primary`…).
  Tokens are defined once in `src/app/(frontend)/globals.css` and switch automatically for dark mode.
- Components are **server components** unless they need state or browser APIs. Client components are marked
  `'use client'` and kept small (`dialog`, `tooltip`, `toast`, `nav-link`, `mobile-nav`).
- Prefer native elements (`<dialog>`, `<select>`, `<input type="checkbox">`) for built-in accessibility.
- Every interactive element must work with the keyboard and have a visible focus ring (global `:focus-visible`).
- Handle short, long and missing content: use `min-w-0`, `break-words`, and render optional parts conditionally.
- Animations are CSS only and disabled under `prefers-reduced-motion`.

## Where things live

| Folder | Contents |
|---|---|
| `src/components/ui/` | Primitives: `Button` (+ `buttonVariants` for links), `Input`, `Textarea`, `Select`, `Checkbox`, `Label`, `FormField`, `Card*`, `Badge`, `Alert`, `Dialog`, `Tooltip`, `ToastProvider`, `Table*`, `Spinner`, `Skeleton`. Import from `@/components/ui`. |
| `src/components/layout/` | `Container`, `SiteHeader`, `SiteFooter`, `MobileNav`, `NavLink` (sets `aria-current`), `Sidebar`, `SkipLink` |
| `src/components/shared/` | Composed pieces: `PageHeader`, `Section`, `EmptyState`, `DataList` |
| `src/hooks/` | `useToast`, `useDisclosure` |
| `src/lib/` | `cn` (class joiner), `formatDate`, `toParagraphs` (native `Intl`, no Moment) |

## Patterns

```tsx
// Link styled as a button
<Link href="/admin" className={buttonVariants({ variant: 'outline' })}>Open CMS</Link>

// Form field: label, hint and error are wired to the control via render props
<FormField id="email" label="Email" error={errors.email} required>
  {(field) => <Input {...field} type="email" />}
</FormField>

// Toasts (inside any client component)
const { toast } = useToast()
toast({ title: 'Saved', tone: 'success' })
```

## Adding a component

1. Create it in the right folder; accept `className` and spread native props.
2. Use tokens, not raw colours. Add a token to `globals.css` if one is missing (light **and** dark values).
3. Add it to `src/components/ui/index.ts` (for primitives).
4. Show it on `/design-system` with short, long and missing content.
5. Cover interactive behaviour in `tests/`.
