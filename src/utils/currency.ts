import { DEFAULT_CURRENCY, DEFAULT_LOCALE } from '@/constants/app'
import { formatNumber, parseNumber } from './number'

/** 1500000 → "1.500.000 ₫" (vi-VN, VND) */
export function formatCurrency(
  value: number | null | undefined,
  currency: string = DEFAULT_CURRENCY,
  locale: string = DEFAULT_LOCALE,
): string {
  const fractionDigits = currency === 'VND' ? 0 : 2
  return formatNumber(
    value,
    {
      style: 'currency',
      currency,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    },
    locale,
  )
}

/** Parses "1.500.000 ₫" → 1500000. */
export function parseCurrency(value: string, locale: string = DEFAULT_LOCALE): number | null {
  return parseNumber(value, locale)
}

/** Sums money amounts without floating point drift (works in minor units). */
export function sumMoney(values: readonly number[], fractionDigits = 2): number {
  const factor = 10 ** fractionDigits
  return values.reduce((total, value) => total + Math.round(value * factor), 0) / factor
}
