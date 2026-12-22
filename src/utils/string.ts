export function isBlank(value: string | null | undefined): value is null | undefined | '' {
  return value === null || value === undefined || value.trim() === ''
}

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function truncate(value: string, maxLength: number, suffix = '…'): string {
  return value.length <= maxLength ? value : value.slice(0, maxLength - suffix.length) + suffix
}

/** Removes Vietnamese diacritics: "Nguyễn Văn Đức" → "Nguyen Van Duc". */
export function removeDiacritics(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
}

export function slugify(value: string): string {
  return removeDiacritics(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Accent- and case-insensitive "contains" match, for client-side search. */
export function matchesSearch(haystack: string, needle: string): boolean {
  if (isBlank(needle)) return true
  return removeDiacritics(haystack)
    .toLowerCase()
    .includes(removeDiacritics(needle).toLowerCase().trim())
}

/** "Nguyễn Văn An" → "NA" */
export function getInitials(name: string, max = 2): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ''
  const picked = words.length <= max ? words : [words[0], words[words.length - 1]]
  return picked
    .map((word) => word?.charAt(0).toUpperCase() ?? '')
    .join('')
    .slice(0, max)
}

/** "firstName" / "first_name" → "First Name" */
export function humanize(value: string): string {
  return capitalize(
    value
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/[_-]+/g, ' ')
      .trim(),
  )
}

/** Converts PascalCase/dotted keys (ASP.NET "Address.City") to RHF-style camel paths "address.city". */
export function toCamelPath(path: string): string {
  return path
    .split('.')
    .map((segment) => segment.charAt(0).toLowerCase() + segment.slice(1))
    .join('.')
    .replace(/\[(\d+)\]/g, '.$1')
}
