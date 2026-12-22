import { createQueryKeys } from '@/lib/query'

export const wordKeys = createQueryKeys('words')

export const topicKeys = {
  all: ['topics'] as const,
}
