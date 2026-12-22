export interface HighlightSegment<T extends { original: string }> {
  text: string
  /** Issues covering this segment (empty = plain text). */
  issues: T[]
}

/**
 * Splits `sentence` around the `original` part of each issue (first
 * occurrence; case-insensitive fallback). Issues that cannot be found are not
 * highlighted; overlapping ones are merged into one highlighted segment.
 */
export function highlightIssues<T extends { original: string }>(
  sentence: string,
  issues: T[],
): HighlightSegment<T>[] {
  const lower = sentence.toLowerCase()
  const ranges = issues
    .map((issue) => {
      const needle = issue.original.trim()
      if (!needle) return null
      let start = sentence.indexOf(needle)
      if (start === -1) start = lower.indexOf(needle.toLowerCase())
      return start === -1 ? null : { start, end: start + needle.length, issues: [issue] }
    })
    .filter((range) => range !== null)
    .sort((a, b) => a.start - b.start || b.end - a.end)

  const merged: typeof ranges = []
  for (const range of ranges) {
    const last = merged.at(-1)
    if (last && range.start < last.end) {
      last.end = Math.max(last.end, range.end)
      last.issues.push(...range.issues)
    } else {
      merged.push({ ...range, issues: [...range.issues] })
    }
  }

  const segments: HighlightSegment<T>[] = []
  let cursor = 0
  for (const range of merged) {
    if (range.start > cursor)
      segments.push({ text: sentence.slice(cursor, range.start), issues: [] })
    segments.push({ text: sentence.slice(range.start, range.end), issues: range.issues })
    cursor = range.end
  }
  if (cursor < sentence.length) segments.push({ text: sentence.slice(cursor), issues: [] })
  return segments
}

/** Splits a sentence into words (clickable) and the text between them. */
export function tokenizeSentence(sentence: string): { text: string; isWord: boolean }[] {
  return sentence
    .split(/(\p{L}[\p{L}\p{M}'’-]*\p{L}|\p{L})/u)
    .filter((part) => part !== '')
    .map((text) => ({ text, isWord: /^\p{L}/u.test(text) }))
}
