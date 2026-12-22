import { describe, expect, it } from 'vitest'
import { compactRequest, normalizeTranslateRequest } from './use-ai'

describe('AI request normalization', () => {
  it('trims strings and drops empty optional fields', () => {
    expect(
      compactRequest({
        source: ' Hi. ',
        translation: 'Chào.',
        targetWord: '  ',
        targetMeaning: undefined,
      }),
    ).toEqual({ source: 'Hi.', translation: 'Chào.' })
  })

  it('fills translate defaults (en → vi, vi → en)', () => {
    expect(normalizeTranslateRequest({ text: ' run ' })).toEqual({
      text: 'run',
      sourceLanguage: 'en',
      targetLanguage: 'vi',
    })
    expect(normalizeTranslateRequest({ text: 'chạy', sourceLanguage: 'vi' }).targetLanguage).toBe(
      'en',
    )
  })
})
