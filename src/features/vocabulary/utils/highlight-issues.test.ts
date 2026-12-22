import { describe, expect, it } from 'vitest'
import type { SentenceIssue } from '../types'
import { highlightIssues, tokenizeSentence } from './highlight-issues'

const issue = (original: string, type: SentenceIssue['type'] = 'Grammar'): SentenceIssue => ({
  type,
  original,
  suggestion: 'x',
  explanation: 'y',
})

describe('highlightIssues', () => {
  it('merges overlapping issues and keeps the rest as plain text', () => {
    const grammar = issue('have recieved')
    const spelling = issue('recieved', 'Spelling')
    const segments = highlightIssues('He have recieved the letter.', [grammar, spelling])
    expect(segments).toEqual([
      { text: 'He ', issues: [] },
      { text: 'have recieved', issues: [grammar, spelling] },
      { text: ' the letter.', issues: [] },
    ])
  })

  it('uses the first occurrence, falls back to case-insensitive, skips unknown parts', () => {
    const a = issue('the')
    const b = issue('HE')
    const missing = issue('nowhere')
    const segments = highlightIssues('He saw the the cat.', [a, b, missing])
    expect(segments.filter((s) => s.issues.length > 0).map((s) => s.text)).toEqual(['He', 'the'])
    expect(segments.map((s) => s.text).join('')).toBe('He saw the the cat.')
  })
})

describe('tokenizeSentence', () => {
  it('splits words from punctuation and spaces', () => {
    expect(tokenizeSentence("She's running, isn't she?")).toEqual([
      { text: "She's", isWord: true },
      { text: ' ', isWord: false },
      { text: 'running', isWord: true },
      { text: ', ', isWord: false },
      { text: "isn't", isWord: true },
      { text: ' ', isWord: false },
      { text: 'she', isWord: true },
      { text: '?', isWord: false },
    ])
  })
})
