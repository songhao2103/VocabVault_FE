import type { Topic } from '../types'

/** The user's own topics first, then the system ones; by name in each group. */
export const sortTopics = (topics: readonly Topic[]): Topic[] =>
  [...topics].sort(
    (a, b) => Number(a.isSystem) - Number(b.isSystem) || a.name.localeCompare(b.name, 'vi'),
  )

/** Same rule as the server's uniqueness check: case-insensitive, accents matter. */
export function findTopicByName(topics: readonly Topic[], name: string): Topic | undefined {
  const wanted = name.trim().toLowerCase()
  return topics.find((topic) => topic.name.toLowerCase() === wanted)
}
