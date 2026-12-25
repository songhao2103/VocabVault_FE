import { AppButton, AppDialog } from '@/components/common'
import { AppForm, FormInput, FormTextarea, useAppForm } from '@/components/form'
import { LIMITS } from '../constants'
import { useCreateTopic, useUpdateTopic } from '../hooks/use-vocabulary'
import { toTopicFormValues, toTopicRequest, topicSchema } from '../schemas/topic.schema'
import type { Topic } from '../types'

const FORM_ID = 'topic-form'

export interface TopicFormDialogProps {
  /** `null` creates a new topic. */
  topic: Topic | null
  onClose: () => void
}

/** Mounted only while open, so the form always starts from `topic`. */
export function TopicFormDialog({ topic, onClose }: TopicFormDialogProps) {
  const { mutateAsync: createTopic } = useCreateTopic()
  const { mutateAsync: updateTopic } = useUpdateTopic()
  const form = useAppForm({ schema: topicSchema, defaultValues: toTopicFormValues(topic) })
  const { isSubmitting } = form.formState

  return (
    <AppDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={topic ? 'Sửa chủ đề' : 'Chủ đề mới'}
      description={topic ? undefined : 'Gom các từ bạn muốn học cùng nhau.'}
      size="sm"
      preventClose={isSubmitting}
      footer={
        <>
          <AppButton variant="outline" onClick={onClose} disabled={isSubmitting}>
            Huỷ
          </AppButton>
          <AppButton type="submit" form={FORM_ID} loading={isSubmitting}>
            {topic ? 'Lưu' : 'Tạo'}
          </AppButton>
        </>
      }
    >
      <AppForm
        id={FORM_ID}
        form={form}
        className="py-1"
        onSubmit={async (values) => {
          const body = toTopicRequest(values)
          await (topic ? updateTopic({ topicId: topic.id, body }) : createTopic(body))
          onClose()
        }}
      >
        <FormInput
          control={form.control}
          name="name"
          label="Tên"
          placeholder="Ví dụ: Phim ảnh"
          maxLength={LIMITS.topicName}
          autoComplete="off"
          required
        />
        <FormTextarea
          control={form.control}
          name="description"
          label="Mô tả"
          placeholder="Không bắt buộc"
          maxLength={LIMITS.topicDescription}
          rows={2}
        />
      </AppForm>
    </AppDialog>
  )
}
