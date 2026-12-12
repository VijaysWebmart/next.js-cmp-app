'use client'

import type { Field } from 'payload'
import { useId } from 'react'

import { Input, Select, Textarea } from '@/components/ui'
import { cn } from '@/lib/cn'

import { useBuilder } from '../context'
import { isDocument, isRecord, type Path } from '../lib/data'
import { hasName } from '../lib/schema'
import { ArrayField } from './array-field'
import { FieldShell, Segmented, Switch } from './controls'
import { IconField } from './icon-field'
import { MediaField } from './media-field'
import { RichTextField } from './rich-text-field'

export interface FieldListProps {
  fields: Field[]
  /** The whole block, passed to Payload `admin.condition` functions. */
  data: Record<string, unknown>
  /** The object these fields read from and write to. */
  siblingData: Record<string, unknown>
  /** Path of `siblingData` inside the block. */
  path: Path
  /** Prefix of server error paths for this block, e.g. "layout.2". */
  errorPrefix: string
  onChange: (path: Path, value: unknown, key?: string) => void
}

type Option = { label: string; value: string }

const humanize = (name: string) =>
  name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (first) => first.toUpperCase())

export function fieldLabel(field: Field): string {
  const label = 'label' in field ? field.label : undefined
  if (typeof label === 'string') return label
  return hasName(field) ? humanize(field.name) : ''
}

function description(field: Field): string | undefined {
  const value = field.admin && 'description' in field.admin ? field.admin.description : undefined
  return typeof value === 'string' ? value : undefined
}

function optionsOf(field: Field): Option[] {
  if (!('options' in field) || !Array.isArray(field.options)) return []
  return field.options.map((option) =>
    typeof option === 'string'
      ? { label: humanize(option), value: option }
      : { label: typeof option.label === 'string' ? option.label : option.value, value: option.value },
  )
}

function isVisible(field: Field, data: Record<string, unknown>, siblingData: Record<string, unknown>): boolean {
  const admin = field.admin as { hidden?: boolean; condition?: (...args: unknown[]) => boolean } | undefined
  if (admin?.hidden) return false
  if (!admin?.condition) return true
  try {
    return Boolean(admin.condition(data, siblingData, { blockData: data, operation: 'update', path: [], user: null }))
  } catch {
    return true
  }
}

/** Narrow inspector: anything up to half width sits two per row, wider fields take the full row. */
function widthClass(field: Field): string {
  if (hasName(field) && field.name === 'scheme') return 'basis-full'
  const width = field.admin && 'width' in field.admin ? String(field.admin.width ?? '') : ''
  const percent = Number.parseFloat(width)
  return percent && percent <= 50 ? 'basis-[calc(50%-0.375rem)] grow' : 'basis-full'
}

export function FieldList(props: FieldListProps) {
  const { fields, data, siblingData } = props
  return (
    <>
      {fields.map((field, index) => {
        if (!isVisible(field, data, siblingData)) return null
        const key = hasName(field) ? field.name : `${field.type}-${index}`
        return <FieldItem key={key} {...props} field={field} />
      })}
    </>
  )
}

function FieldItem(props: FieldListProps & { field: Field; compact?: boolean }) {
  const { field, siblingData, path, errorPrefix, onChange, data, compact = false } = props
  const { pages, errors } = useBuilder()
  const id = useId()

  switch (field.type) {
    case 'row': {
      const visible = field.fields.filter((child) => isVisible(child, data, siblingData))
      if (!visible.length) return null
      return (
        <div className="flex flex-wrap items-end gap-3">
          {visible.map((child, index) => (
            <div key={hasName(child) ? child.name : index} className={cn('min-w-0', widthClass(child))}>
              <FieldItem {...props} field={child} compact={widthClass(child) !== 'basis-full'} />
            </div>
          ))}
        </div>
      )
    }
    case 'collapsible':
      return (
        <details className="rounded-lg border px-3 py-2">
          <summary className="cursor-pointer text-[13px] font-medium">{fieldLabel(field) || 'More'}</summary>
          <div className="mt-3 space-y-4">
            <FieldList {...props} fields={field.fields} />
          </div>
        </details>
      )
    case 'tabs':
      return (
        <>
          {field.tabs.map((tab, index) =>
            'name' in tab && tab.name ? (
              <FieldList
                key={tab.name}
                {...props}
                fields={tab.fields}
                siblingData={isRecord(siblingData[tab.name]) ? (siblingData[tab.name] as Record<string, unknown>) : {}}
                path={[...path, tab.name]}
              />
            ) : (
              <FieldList key={index} {...props} fields={tab.fields} />
            ),
          )}
        </>
      )
    case 'ui':
    case 'join':
      return null
  }

  if (!hasName(field)) return null
  const fieldPath: Path = [...path, field.name]
  const value = siblingData[field.name]
  const error = errors[`${errorPrefix}.${fieldPath.join('.')}`]
  const label = fieldLabel(field)
  const required = 'required' in field ? Boolean(field.required) : false
  const help = description(field)
  const set = (next: unknown) => onChange(fieldPath, next, fieldPath.join('.'))
  const placeholder =
    field.admin && 'placeholder' in field.admin && typeof field.admin.placeholder === 'string'
      ? field.admin.placeholder
      : undefined

  switch (field.type) {
    case 'group': {
      const nested = isRecord(value) ? value : {}
      const showLabel = 'label' in field && field.label !== false && label
      return (
        <div className={cn('space-y-3', showLabel && 'rounded-lg border bg-muted/30 p-3')}>
          {showLabel ? <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</p> : null}
          <FieldList {...props} fields={field.fields} siblingData={nested} path={fieldPath} />
        </div>
      )
    }
    case 'array':
      return <ArrayField {...props} field={field} value={value} path={fieldPath} />
    case 'text':
    case 'email':
    case 'number': {
      const max = 'maxLength' in field ? field.maxLength : undefined
      const text = value === null || value === undefined ? '' : String(value)
      return (
        <FieldShell
          label={label}
          htmlFor={id}
          required={required}
          description={help}
          error={error}
          counter={max ? `${text.length}/${max}` : undefined}
        >
          <Input
            id={id}
            type={field.type === 'number' ? 'number' : 'text'}
            value={text}
            placeholder={placeholder}
            aria-invalid={error ? true : undefined}
            onChange={(event) =>
              set(field.type === 'number' ? (event.target.value === '' ? null : Number(event.target.value)) : event.target.value)
            }
          />
        </FieldShell>
      )
    }
    case 'textarea': {
      const max = 'maxLength' in field ? field.maxLength : undefined
      const text = typeof value === 'string' ? value : ''
      const rows = field.admin && 'rows' in field.admin && typeof field.admin.rows === 'number' ? field.admin.rows : 3
      return (
        <FieldShell
          label={label}
          htmlFor={id}
          required={required}
          description={help}
          error={error}
          counter={max ? `${text.length}/${max}` : undefined}
        >
          <Textarea id={id} rows={rows} value={text} placeholder={placeholder} aria-invalid={error ? true : undefined} onChange={(event) => set(event.target.value)} />
        </FieldShell>
      )
    }
    case 'date': {
      // Payload stores ISO timestamps; the picker edits the calendar day (noon UTC avoids time-zone day shifts).
      const day = typeof value === 'string' ? value.slice(0, 10) : ''
      return (
        <FieldShell label={label} htmlFor={id} required={required} description={help} error={error}>
          <Input
            id={id}
            type="date"
            value={day}
            aria-invalid={error ? true : undefined}
            onChange={(event) => set(event.target.value ? `${event.target.value}T12:00:00.000Z` : null)}
          />
        </FieldShell>
      )
    }
    case 'checkbox':
      return <Switch label={label} description={help} checked={Boolean(value)} onChange={set} />
    case 'select':
    case 'radio': {
      const options = optionsOf(field)
      const current = typeof value === 'string' ? value : ''
      if (field.name === 'icon') {
        return <IconField label={label} options={options} value={current} onChange={set} />
      }
      if (field.name === 'scheme') {
        return <SchemeField label={label} options={options} value={current} onChange={set} />
      }
      // "Name: what it does" options read best as cards.
      if (options.every((option) => option.label.includes(': '))) {
        return <OptionCards label={label} description={help} options={options} value={current} onChange={set} />
      }
      // Segmented buttons only when every label fits; otherwise a dropdown.
      const characters = options.reduce((total, option) => total + option.label.length, 0)
      const segmented =
        options.length <= (field.type === 'radio' ? 4 : 3) &&
        options.every((option) => option.label.length <= 14) &&
        characters <= (compact ? 12 : 30)
      return (
        <FieldShell label={label} htmlFor={segmented ? undefined : id} required={required} description={help} error={error}>
          {segmented ? (
            <Segmented label={label} value={current} options={options} onChange={set} />
          ) : (
            <Select
              id={id}
              value={current}
              placeholder={required ? undefined : 'None'}
              options={options}
              onChange={(event) => set(event.target.value || null)}
            />
          )}
        </FieldShell>
      )
    }
    case 'upload':
      return <MediaField label={label} required={required} description={help} error={error} value={value} onChange={set} />
    case 'relationship': {
      const currentId = isDocument(value) ? String(value.id) : value === null || value === undefined ? '' : String(value)
      return (
        <FieldShell label={label} htmlFor={id} required={required} description={help} error={error}>
          <Select
            id={id}
            value={currentId}
            placeholder="Choose a page"
            options={pages.map((page) => ({ value: String(page.id), label: page.title }))}
            onChange={(event) => set(pages.find((page) => String(page.id) === event.target.value) ?? null)}
          />
        </FieldShell>
      )
    }
    case 'richText':
      return <RichTextField label={label} required={required} description={help} error={error} value={value} onChange={set} />
    default:
      return (
        <p className="text-xs text-muted-foreground">
          “{label}” ({field.type}) can be edited in the classic editor.
        </p>
      )
  }
}

const SCHEME_SWATCH: Record<string, string> = {
  default: 'bg-white',
  muted: 'bg-[#eef1f5]',
  brand: 'bg-[#2563eb]',
  dark: 'bg-[#1e2330]',
}

/** Section background picker with colour swatches. */
function SchemeField({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: Option[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <FieldShell label={label}>
      <div role="radiogroup" aria-label={label} className="grid grid-cols-4 gap-2">
        {options.map((option) => {
          const checked = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={checked}
              onClick={() => onChange(option.value)}
              className="group flex flex-col items-center gap-1.5 rounded-lg p-1 text-[11px] font-medium text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'h-9 w-full rounded-md border transition-shadow',
                  SCHEME_SWATCH[option.value] ?? 'bg-muted',
                  checked ? 'ring-2 ring-primary ring-offset-2' : 'group-hover:ring-1 group-hover:ring-border',
                )}
              />
              <span className={cn('leading-tight', checked && 'text-foreground')}>{option.label}</span>
            </button>
          )
        })}
      </div>
    </FieldShell>
  )
}

/** Vertical radio cards for options labelled "Name: description". */
function OptionCards({
  label,
  description,
  options,
  value,
  onChange,
}: {
  label: string
  description?: string
  options: Option[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <FieldShell label={label} description={description}>
      <div role="radiogroup" aria-label={label} className="grid gap-1.5">
        {options.map((option) => {
          const [name, ...rest] = option.label.split(': ')
          const checked = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={checked}
              onClick={() => onChange(option.value)}
              className={cn(
                'flex items-start gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                checked ? 'border-primary bg-primary/5' : 'hover:bg-muted/60',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border',
                  checked ? 'border-primary' : 'border-input',
                )}
              >
                {checked ? <span className="size-2 rounded-full bg-primary" /> : null}
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-medium">{name}</span>
                <span className="block text-xs text-muted-foreground">{rest.join(': ')}</span>
              </span>
            </button>
          )
        })}
      </div>
    </FieldShell>
  )
}
