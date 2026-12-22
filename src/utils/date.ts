import {
  differenceInCalendarDays,
  format,
  formatDistanceToNow,
  isValid,
  parse,
  parseISO,
} from 'date-fns'
import { vi } from 'date-fns/locale'
import { API_DATE_FORMAT, DATE_FORMAT, DATE_TIME_FORMAT } from '@/constants/app'

export type DateInput = Date | string | number | null | undefined

/** Converts any supported input to a valid Date, or `null`. ISO strings are parsed strictly. */
export function toDate(value: DateInput): Date | null {
  if (value === null || value === undefined || value === '') return null
  const date =
    value instanceof Date ? value : typeof value === 'string' ? parseISO(value) : new Date(value)
  return isValid(date) ? date : null
}

export function formatDate(value: DateInput, pattern: string = DATE_FORMAT, fallback = ''): string {
  const date = toDate(value)
  return date ? format(date, pattern, { locale: vi }) : fallback
}

export function formatDateTime(value: DateInput, fallback = ''): string {
  return formatDate(value, DATE_TIME_FORMAT, fallback)
}

/** "3 phút trước" style relative time. */
export function formatRelative(value: DateInput, fallback = ''): string {
  const date = toDate(value)
  return date ? formatDistanceToNow(date, { addSuffix: true, locale: vi }) : fallback
}

/** Serializes a date for the API as `yyyy-MM-dd` (no timezone shift). */
export function toApiDate(value: DateInput): string | null {
  const date = toDate(value)
  return date ? format(date, API_DATE_FORMAT) : null
}

/** Parses a user-typed string in a given pattern (default dd/MM/yyyy). */
export function parseDate(value: string, pattern: string = DATE_FORMAT): Date | null {
  const date = parse(value, pattern, new Date())
  return isValid(date) ? date : null
}

export function daysBetween(from: DateInput, to: DateInput): number | null {
  const a = toDate(from)
  const b = toDate(to)
  return a && b ? differenceInCalendarDays(b, a) : null
}
