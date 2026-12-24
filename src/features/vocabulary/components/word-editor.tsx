import { ArrowLeft, Save, Sparkles, Trash2, Undo2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { AppAlert, AppButton, appToast, PageContainer, useConfirm } from '@/components/common'
import { AppForm, FormRootError, FormSubmitButton, useAppForm } from '@/components/form'
import { isAppError } from '@/services'
import { formatDateTime } from '@/utils/date'
import { WORD_ERROR_CODES, WORDS_PATH, wordPath } from '../constants'
import { useCreateWord, useDeleteWord, useSaveWord } from '../hooks/use-vocabulary'
import { useAiAccess } from '../hooks/use-ai-access'
import { useUnsavedChangesGuard } from '../hooks/use-unsaved-changes-guard'
import {
  emptyWordEditorValues,
  toWordEditorValues,
  wordEditorSchema,
  type WordEditorOutput,
  type WordEditorValues,
} from '../schemas/word-editor.schema'
import type { WordDetail } from '../types'
import { FormsSection } from './forms-section'
import { AiEditorAssistant } from './ai-editor-assistant'
import { AiSentencePracticeSection } from './ai-sentence-practice-section'
import { RelationsSection } from './relations-section'
import { SensesSection } from './senses-section'
import { TopicsSection } from './topics-section'
import { WordInfoSection } from './word-info-section'

const FORM_ID = 'word-editor'

export type WordEditorProps =
  | {
      mode: 'create'
      word?: never
      /** Prefilled values (e.g. from the AI dictionary). */
      initialValues?: WordEditorValues
    }
  | { mode: 'edit'; word: WordDetail; initialValues?: never }

/**
 * Add / edit page body: every piece of a word on one screen.
 * - create: one `POST /api/words` (single transaction on the server);
 * - edit: the form is diffed against `word` and saved through the child
 *   endpoints; relations are saved immediately by their own section.
 */
export function WordEditor({ mode, word, initialValues }: WordEditorProps) {
  const navigate = useNavigate()
  const confirm = useConfirm()
  const form = useAppForm({
    schema: wordEditorSchema,
    defaultValues: word ? toWordEditorValues(word) : (initialValues ?? emptyWordEditorValues()),
  })
  const { isDirty, isSubmitting } = form.formState
  const guard = useUnsavedChangesGuard(isDirty)
  const createWord = useCreateWord()
  const saveWord = useSaveWord(word?.id ?? '')
  const { mutateAsync: removeWord } = useDeleteWord()
  const [duplicateText, setDuplicateText] = useState<string | null>(null)
  const [assistantOpen, setAssistantOpen] = useState(false)
  const { allowed: aiAllowed } = useAiAccess()

  // Ctrl/Cmd + S saves.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        const element = document.getElementById(FORM_ID)
        if (element instanceof HTMLFormElement) element.requestSubmit()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const onSubmit = async (values: WordEditorOutput) => {
    setDuplicateText(null)
    try {
      if (!word) {
        const created = await createWord.mutateAsync(values)
        guard.allowNavigation()
        void navigate(wordPath(created.id), { replace: true })
        return
      }
      const result = await saveWord.mutateAsync({
        baseline: word,
        values,
        onCreated: (path, serverId) => form.setValue(path as `senses.${number}.serverId`, serverId),
      })
      form.reset(toWordEditorValues(result.word))
      if (result.requests === 0) appToast.info('Không có thay đổi nào để lưu')
      else appToast.success('Đã lưu thay đổi')
    } catch (error) {
      if (isAppError(error) && error.code === WORD_ERROR_CODES.wordDuplicate) {
        setDuplicateText(values.text)
      }
      throw error
    }
  }

  const handleDelete = () => {
    if (!word) return
    void confirm({
      title: `Xoá từ "${word.text}"?`,
      description:
        'Toàn bộ nghĩa, ví dụ, dạng từ, phát âm và quan hệ của từ này sẽ bị xoá. Không thể hoàn tác.',
      confirmText: 'Xoá',
      variant: 'destructive',
      onConfirm: async () => {
        await removeWord(word.id)
        guard.allowNavigation()
        void navigate(WORDS_PATH, { replace: true })
      },
    })
  }

  return (
    <PageContainer
      title={word ? word.text : 'Thêm từ mới'}
      documentTitle={word ? word.text : 'Thêm từ mới'}
      description={
        word
          ? [
              `Thêm lúc ${formatDateTime(word.createdAt)}`,
              word.updatedAt && `cập nhật ${formatDateTime(word.updatedAt)}`,
            ]
              .filter(Boolean)
              .join(' · ')
          : 'Nhập từ cùng nghĩa, ví dụ, dạng từ, phát âm và chủ đề; tất cả được lưu một lần.'
      }
      actions={
        <>
          {aiAllowed && (
            <AppButton
              variant="outline"
              leftIcon={<Sparkles />}
              onClick={() => setAssistantOpen(true)}
            >
              Trợ lý AI
            </AppButton>
          )}
          <AppButton asChild variant="outline">
            <Link to={WORDS_PATH}>
              <ArrowLeft />
              Danh sách
            </Link>
          </AppButton>
          {mode === 'edit' && (
            <AppButton variant="destructive" leftIcon={<Trash2 />} onClick={handleDelete}>
              Xoá từ
            </AppButton>
          )}
        </>
      }
    >
      <AppForm
        id={FORM_ID}
        form={form}
        onSubmit={onSubmit}
        showRootError={false}
        className="gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]"
      >
        <div className="grid min-w-0 content-start gap-6">
          <FormRootError />
          {duplicateText && (
            <AppAlert
              variant="warning"
              title="Từ này đã có trong sổ"
              action={
                <AppButton asChild size="sm" variant="outline">
                  <Link to={`${WORDS_PATH}?q=${encodeURIComponent(duplicateText)}`}>
                    Tìm trong danh sách
                  </Link>
                </AppButton>
              }
            >
              “{duplicateText}” đã tồn tại (không phân biệt hoa/thường và khoảng trắng).
            </AppAlert>
          )}
          <WordInfoSection mode={mode} word={word} />
          <SensesSection />
          <FormsSection mode={mode} word={word} />
        </div>

        <aside className="grid min-w-0 content-start gap-6">
          <TopicsSection />
          <RelationsSection word={word ?? null} />
          <AiSentencePracticeSection />
          {aiAllowed && <AiEditorAssistant open={assistantOpen} onOpenChange={setAssistantOpen} />}
        </aside>

        <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center gap-2 border-t bg-background/95 px-1 py-3 backdrop-blur lg:col-span-2">
          <span className="text-sm text-muted-foreground">
            {isSubmitting
              ? 'Đang lưu...'
              : isDirty
                ? 'Có thay đổi chưa lưu'
                : mode === 'edit'
                  ? 'Không có thay đổi'
                  : ''}
          </span>
          <div className="ml-auto flex gap-2">
            <AppButton
              variant="outline"
              leftIcon={<Undo2 />}
              disabled={!isDirty || isSubmitting}
              onClick={() => {
                form.reset()
                setDuplicateText(null)
              }}
            >
              Hoàn tác
            </AppButton>
            <FormSubmitButton leftIcon={<Save />}>
              {mode === 'create' ? 'Thêm từ' : 'Lưu thay đổi'}
            </FormSubmitButton>
          </div>
        </div>
      </AppForm>
    </PageContainer>
  )
}
