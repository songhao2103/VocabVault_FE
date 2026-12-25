import { z } from 'zod'
import { LIMITS } from '../constants'
import type { Topic, TopicRequest } from '../types'

export const topicSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Hãy đặt tên cho chủ đề')
    .max(LIMITS.topicName, `Tên tối đa ${LIMITS.topicName} ký tự`),
  description: z
    .string()
    .trim()
    .max(LIMITS.topicDescription, `Mô tả tối đa ${LIMITS.topicDescription} ký tự`),
})

export type TopicFormValues = z.infer<typeof topicSchema>

export const toTopicFormValues = (topic: Topic | null): TopicFormValues => ({
  name: topic?.name ?? '',
  description: topic?.description ?? '',
})

export const toTopicRequest = (values: TopicFormValues): TopicRequest => ({
  name: values.name,
  description: values.description || null,
})
