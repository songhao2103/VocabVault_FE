import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { emptyToUndefined, matchField, v } from './validation'

describe('validation helpers', () => {
  it('validates common fields', () => {
    expect(v.email().safeParse('a@b.co').success).toBe(true)
    expect(v.email().safeParse('nope').success).toBe(false)
    expect(v.phoneVN().safeParse('0912345678').success).toBe(true)
    expect(v.phoneVN().safeParse('+84912345678').success).toBe(true)
    expect(v.phoneVN().safeParse('12345').success).toBe(false)
    expect(v.password().safeParse('Abcdefg1').success).toBe(true)
    expect(v.password().safeParse('abcdefgh').success).toBe(false)
    expect(v.requiredString('Tên').safeParse('   ').success).toBe(false)
  })

  it('matchField puts the error on the confirm field', () => {
    const schema = z.object({ a: z.string(), b: z.string() }).superRefine(matchField('a', 'b'))
    const result = schema.safeParse({ a: 'x', b: 'y' })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(['b'])
  })

  it('emptyToUndefined', () => {
    expect(emptyToUndefined({ a: '', b: 'x', c: 0 })).toEqual({ a: undefined, b: 'x', c: 0 })
  })
})
