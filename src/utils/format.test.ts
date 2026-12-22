import { describe, expect, it } from 'vitest'
import { formatCurrency, sumMoney } from './currency'
import { formatDate, toApiDate, toDate } from './date'
import { formatBytes, getFileNameFromContentDisposition, isAcceptedFile } from './file'
import { clamp, formatNumber, parseNumber, roundTo } from './number'
import {
  getInitials,
  humanize,
  matchesSearch,
  removeDiacritics,
  slugify,
  toCamelPath,
  truncate,
} from './string'
import { buildUrl, getSafeRedirect, joinUrl, toQueryString } from './url'

describe('string', () => {
  it('handles Vietnamese text', () => {
    expect(removeDiacritics('Nguyễn Văn Đức')).toBe('Nguyen Van Duc')
    expect(slugify('Báo cáo Tháng 12/2026!')).toBe('bao-cao-thang-122026')
    expect(matchesSearch('Trần Thị Hằng', 'hang')).toBe(true)
    expect(matchesSearch('Trần Thị Hằng', '  ')).toBe(true)
    expect(getInitials('Nguyễn Văn An')).toBe('NA')
    expect(getInitials('admin')).toBe('A')
  })

  it('formats helpers', () => {
    expect(truncate('abcdefghij', 5)).toBe('abcd…')
    expect(humanize('firstName')).toBe('First Name')
    expect(toCamelPath('Address.City')).toBe('address.city')
    expect(toCamelPath('Items[0].Name')).toBe('items.0.name')
  })
})

describe('number & currency', () => {
  it('formats and parses vi-VN numbers', () => {
    expect(formatNumber(1234567)).toBe('1.234.567')
    expect(formatNumber(null)).toBe('')
    expect(parseNumber('1.234,5')).toBe(1234.5)
    expect(parseNumber('abc')).toBeNull()
    expect(formatCurrency(1500000)).toMatch(/1\.500\.000\s?₫/)
    expect(sumMoney([0.1, 0.2])).toBe(0.3)
    expect(clamp(15, 0, 10)).toBe(10)
    expect(roundTo(1.005, 2)).toBe(1.01)
  })
})

describe('date', () => {
  it('parses and formats safely', () => {
    expect(toDate('not a date')).toBeNull()
    expect(formatDate('2026-03-09')).toBe('09/03/2026')
    expect(formatDate(undefined, undefined, '—')).toBe('—')
    expect(toApiDate(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})

describe('url', () => {
  it('builds urls and query strings', () => {
    expect(toQueryString({ a: 1, b: '', c: null, d: ['x', 'y'], e: true })).toBe(
      'a=1&d=x&d=y&e=true',
    )
    expect(buildUrl('/users/:id/roles', { id: 42 }, { page: 2 })).toBe('/users/42/roles?page=2')
    expect(() => buildUrl('/users/:id')).toThrow(/Missing path param/)
    expect(joinUrl('/api/', '/users/', 'x')).toBe('/api/users/x')
  })

  it('blocks open redirects', () => {
    expect(getSafeRedirect('/users?page=2')).toBe('/users?page=2')
    expect(getSafeRedirect('https://evil.com')).toBe('/')
    expect(getSafeRedirect('//evil.com')).toBe('/')
    expect(getSafeRedirect(null, '/home')).toBe('/home')
  })
})

describe('file', () => {
  it('formats bytes and checks accept rules', () => {
    expect(formatBytes(0)).toBe('0 B')
    expect(formatBytes(1536)).toBe('1.5 KB')
    expect(isAcceptedFile({ name: 'a.PDF', type: 'application/pdf' }, '.pdf')).toBe(true)
    expect(isAcceptedFile({ name: 'a.png', type: 'image/png' }, 'image/*')).toBe(true)
    expect(
      isAcceptedFile({ name: 'a.exe', type: 'application/x-msdownload' }, '.pdf,image/*'),
    ).toBe(false)
    expect(
      getFileNameFromContentDisposition("attachment; filename*=UTF-8''b%C3%A1o-c%C3%A1o.xlsx"),
    ).toBe('báo-cáo.xlsx')
    expect(getFileNameFromContentDisposition('attachment; filename="report.xlsx"')).toBe(
      'report.xlsx',
    )
  })
})
