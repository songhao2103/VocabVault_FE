import { DEFAULT_LOCALE } from '@/constants/app'

export function formatNumber(
  value: number | null | undefined,
  options: Intl.NumberFormatOptions = {},
  locale: string = DEFAULT_LOCALE,
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return ''
  return new Intl.NumberFormat(locale, options).format(value)
}

export function formatPercent(value: number | null | undefined, fractionDigits = 0): string {
  return formatNumber(value, {
    style: 'percent',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })
}

/** 1234567 → "1,2 Tr" (vi) / "1.2M" (en) */
export function formatCompact(value: number | null | undefined, locale: string = DEFAULT_LOCALE) {
  return formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 }, locale)
}

/** Parses a localized numeric string ("1.234,5" in vi-VN) to a number. */
export function parseNumber(value: string, locale: string = DEFAULT_LOCALE): number | null {
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6)
  const group = parts.find((p) => p.type === 'group')?.value ?? ','
  const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.'
  const normalized = value
    .trim()
    .replaceAll(group, '')
    .replaceAll(/\s/g, '')
    .replace(decimal, '.')
    .replace(/[^\d.-]/g, '')
  if (normalized === '' || normalized === '-') return null
  const result = Number(normalized)
  return Number.isFinite(result) ? result : null
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function roundTo(value: number, fractionDigits = 2): number {
  const factor = 10 ** fractionDigits
  return Math.round((value + Number.EPSILON) * factor) / factor
}
