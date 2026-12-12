export type ClassValue = string | number | null | undefined | false | ClassValue[]

/**
 * Joins class names, skipping falsy values. Dependency-free alternative to clsx.
 * Component variants are designed not to conflict, so no class merging is needed.
 */
export function cn(...inputs: ClassValue[]): string {
  const classes: string[] = []
  for (const input of inputs) {
    if (!input && input !== 0) continue
    if (Array.isArray(input)) {
      const nested = cn(...input)
      if (nested) classes.push(nested)
    } else {
      classes.push(String(input))
    }
  }
  return classes.join(' ')
}
