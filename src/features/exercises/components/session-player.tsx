import { ArrowRight, Flag, ListChecks, Sparkles } from 'lucide-react'
import { useState } from 'react'
import {
  AppAlert,
  AppBadge,
  AppButton,
  AppCard,
  AppLoading,
  PageContainer,
  useConfirm,
} from '@/components/common'
import { AiErrorAlert, useUnsavedChangesGuard } from '@/features/vocabulary'
import { toAppError } from '@/services'
import { EMPTY_DRAFT, EXERCISE_TYPE_CONFIG } from '../constants'
import { useAbandonSession, useAnswerQuestion, useReportQuestion } from '../hooks/use-exercises'
import type { AnswerDraft, AnswerRequest, SessionDetail } from '../types'
import { getErrorText, isAiError } from '../utils/exercise-errors'
import { findNextUnanswered, toAnswerRequest } from '../utils/session'
import { QuestionBody } from './question-body'
import { QuestionNav } from './question-nav'
import { QuestionResultPanel } from './question-result-panel'
import { SessionLabel } from './session-label'
import { SessionSummary } from './session-summary'

/** Answers a session, then shows its result. Mount with `key={session.id}`. */
export function SessionPlayer({ detail }: { detail: SessionDetail }) {
  const { session, questions } = detail
  const inProgress = session.status === 'InProgress'

  const [showSummary, setShowSummary] = useState(!inProgress)
  // Resumes at the first unanswered question.
  const [index, setIndex] = useState(() => Math.max(findNextUnanswered(questions, -1), 0))
  // Kept per question, so jumping around loses nothing.
  const [drafts, setDrafts] = useState<Record<string, AnswerDraft>>({})

  const confirm = useConfirm()
  const answer = useAnswerQuestion(session.id)
  const report = useReportQuestion(session.id)
  const abandon = useAbandonSession(session.id)

  const hasUnsentDraft =
    inProgress &&
    questions.some((item) => {
      const itemDraft = drafts[item.id]
      return !item.result && itemDraft !== undefined && toAnswerRequest(item, itemDraft) !== null
    })
  useUnsavedChangesGuard(hasUnsentDraft)

  const question = questions[index]
  if (showSummary || !question) {
    return (
      <SessionSummary
        detail={detail}
        onOpenQuestion={(next) => {
          setIndex(next)
          setShowSummary(false)
        }}
      />
    )
  }

  const { result } = question
  const open = inProgress && !result
  const draft = drafts[question.id] ?? EMPTY_DRAFT
  const request = toAnswerRequest(question, draft)
  const typeConfig = EXERCISE_TYPE_CONFIG[question.type]
  const gradedByAi = question.type === 'TranslateSentence' || question.type === 'MakeSentence'

  const submit = (body: AnswerRequest | null) => {
    if (body && open && !answer.isPending) answer.mutate({ questionId: question.id, body })
  }
  const error =
    open && answer.error && answer.variables.questionId === question.id
      ? toAppError(answer.error)
      : null

  // Finished: goes through every question in order, then back to the result.
  const nextIndex = inProgress
    ? findNextUnanswered(questions, index)
    : index + 1 < questions.length
      ? index + 1
      : -1
  const justAnswered = answer.variables?.questionId === question.id

  const askReport = () =>
    void confirm({
      title: 'Báo câu này bị lỗi?',
      description:
        'Dùng khi đề hoặc kết quả chấm sai. Câu này sẽ không tính vào điểm. Không thể hoàn tác.',
      confirmText: 'Báo lỗi',
      onConfirm: () => report.mutateAsync(question.id),
    })

  const askAbandon = () =>
    void confirm({
      title: 'Kết thúc bài tại đây?',
      description:
        'Bạn sẽ không làm tiếp bài này được nữa. Nếu chỉ muốn làm sau, hãy rời trang: bài vẫn được giữ trong “Đang làm dở”.',
      confirmText: 'Kết thúc',
      variant: 'destructive',
      onConfirm: async () => {
        await abandon.mutateAsync()
        setShowSummary(true)
      },
    })

  return (
    <PageContainer
      title={<SessionLabel session={session} />}
      documentTitle="Làm bài"
      width="narrow"
      actions={
        inProgress ? (
          <AppButton variant="outline" size="sm" disabled={answer.isPending} onClick={askAbandon}>
            Kết thúc sớm
          </AppButton>
        ) : (
          <AppButton
            variant="outline"
            size="sm"
            leftIcon={<ListChecks />}
            onClick={() => setShowSummary(true)}
          >
            Xem kết quả
          </AppButton>
        )
      }
    >
      <QuestionNav
        questions={questions}
        current={index}
        onSelect={setIndex}
        disabled={answer.isPending}
      />

      <AppCard
        title={
          <span className="flex flex-wrap items-center gap-2">
            Câu {index + 1}/{questions.length}
            <AppBadge variant="secondary">{typeConfig.label}</AppBadge>
            {question.source === 'Ai' && (
              <AppBadge variant="outline" icon={<Sparkles />}>
                Câu do AI viết
              </AppBadge>
            )}
          </span>
        }
        description={typeConfig.instruction}
        actions={
          !result?.isReported && (
            <AppButton
              variant="ghost"
              size="sm"
              leftIcon={<Flag />}
              disabled={answer.isPending}
              onClick={askReport}
            >
              Báo câu lỗi
            </AppButton>
          )
        }
        contentClassName="grid gap-4"
      >
        <QuestionBody
          key={question.id}
          question={question}
          draft={draft}
          onDraftChange={(next) => setDrafts((old) => ({ ...old, [question.id]: next }))}
          onSubmit={() => submit(request)}
          onAnswer={submit}
          open={open}
          submitting={answer.isPending}
        />

        {result && <QuestionResultPanel question={question} result={result} />}
        {!result && !inProgress && (
          <AppAlert variant="neutral">Câu này chưa được làm khi bài kết thúc.</AppAlert>
        )}

        {error &&
          !answer.isPending &&
          (isAiError(error) ? (
            <AiErrorAlert error={error} onRetry={() => submit(request)} />
          ) : (
            <AppAlert variant="error" title="Chưa nộp được câu trả lời">
              {getErrorText(error)}
            </AppAlert>
          ))}

        {open ? (
          question.type !== 'Flashcard' && (
            <div className="flex flex-wrap items-center gap-3">
              <AppButton
                loading={answer.isPending}
                disabled={!request}
                onClick={() => submit(request)}
              >
                {question.type === 'MatchPairs'
                  ? `Kiểm tra (${draft.pairs.length}/${question.content.left.length})`
                  : 'Kiểm tra'}
              </AppButton>
              <AppButton
                variant="ghost"
                disabled={answer.isPending}
                onClick={() => submit({ skip: true })}
              >
                Không biết
              </AppButton>
              {answer.isPending && gradedByAi && (
                <AppLoading size="sm" text="AI đang chấm, có thể mất vài giây..." />
              )}
            </div>
          )
        ) : (
          <div className="flex justify-end">
            <AppButton
              // Enter goes on after an answer; another question remounts it.
              key={question.id}
              autoFocus={justAnswered}
              rightIcon={<ArrowRight />}
              onClick={() => (nextIndex >= 0 ? setIndex(nextIndex) : setShowSummary(true))}
            >
              {nextIndex >= 0 ? 'Câu tiếp' : 'Xem kết quả'}
            </AppButton>
          </div>
        )}
      </AppCard>
    </PageContainer>
  )
}
