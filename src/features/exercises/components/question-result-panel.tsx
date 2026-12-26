import { ArrowRight, Check, CheckCircle2, CircleX, Flag, Sparkles, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { AppBadge } from '@/components/common'
import { SpeakButton, type AudioAttribution } from '@/features/vocabulary'
import { cn } from '@/lib/utils'
import { FLASHCARD_ANSWERS } from '../constants'
import type { AnswerFeedback, Question, QuestionResult } from '../types'
import { getFilledSentence, reviewPairs } from '../utils/session'
import { WordLink } from './word-link'

const LINK_CLASS = 'underline underline-offset-4'

function getHeading(question: Question, result: QuestionResult): string {
  if (result.isReported) return 'Đã báo lỗi, câu này không tính điểm'
  if (result.submitted?.skipped) return 'Bạn đã bỏ qua câu này'
  if (question.type === 'Flashcard') {
    return result.submitted?.answer === FLASHCARD_ANSWERS.remembered ? 'Đã nhớ' : 'Chưa nhớ'
  }
  if (result.isCorrect) return 'Chính xác!'
  if (question.type === 'MatchPairs') {
    const pairs = reviewPairs(question)
    return `Đúng ${pairs.filter((pair) => pair.isCorrect).length}/${pairs.length} cặp`
  }
  return 'Chưa đúng'
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-0.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <span className="break-words">{children}</span>
    </div>
  )
}

/** An English sentence with a button to hear it. */
function Sentence({ text, label }: { text: string; label: string }) {
  return (
    <>
      {text} <SpeakButton text={text} label={label} className="align-middle" />
    </>
  )
}

function FeedbackView({ feedback, answer }: { feedback: AnswerFeedback; answer: string | null }) {
  const criteria = [
    { label: 'Ngữ pháp', ok: feedback.grammarCorrect },
    { label: 'Ý nghĩa', ok: feedback.meaningCorrect },
    { label: 'Cách dùng từ', ok: feedback.wordUsedCorrectly },
  ]
  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        {criteria.map(({ label, ok }) => (
          <AppBadge
            key={label}
            variant={ok ? 'success' : 'destructive'}
            icon={ok ? <Check /> : <X />}
          >
            {label}
            <span className="sr-only">{ok ? ' đạt' : ' chưa đạt'}</span>
          </AppBadge>
        ))}
      </div>
      {feedback.issues.length > 0 && (
        <ul className="grid gap-2">
          {feedback.issues.map((issue, index) => (
            <li key={index} className="grid gap-0.5">
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="text-muted-foreground line-through">{issue.original}</span>
                <ArrowRight className="size-3 text-muted-foreground" />
                <span className="font-medium">{issue.suggestion}</span>
              </span>
              <span className="text-muted-foreground">{issue.explanation}</span>
            </li>
          ))}
        </ul>
      )}
      {feedback.correctedAnswer && feedback.correctedAnswer.trim() !== answer?.trim() && (
        <Row label="Câu đã sửa">
          <Sentence text={feedback.correctedAnswer} label="câu đã sửa" />
        </Row>
      )}
      {feedback.comment && (
        <p className="flex gap-2 text-muted-foreground italic">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
          {feedback.comment}
        </p>
      )}
    </>
  )
}

/** Credits required by the Creative Commons licence, visible without any click. */
function AudioCredits({ value }: { value: AudioAttribution }) {
  return (
    <p className="text-xs text-muted-foreground">
      Audio: {value.author ?? 'Không rõ tác giả'},{' '}
      {value.licenseUrl ? (
        <a href={value.licenseUrl} target="_blank" rel="noreferrer" className={LINK_CLASS}>
          {value.license}
        </a>
      ) : (
        value.license
      )}
      ,{' '}
      <a href={value.sourceUrl} target="_blank" rel="noreferrer" className={LINK_CLASS}>
        trang gốc
      </a>
    </p>
  )
}

/** Verdict, answer and explanations, once the question is answered or reported. */
export function QuestionResultPanel({
  question,
  result,
}: {
  question: Question
  result: QuestionResult
}) {
  const { answerKey, submitted, feedback } = result
  const [mainAnswer, ...otherAnswers] = answerKey.acceptedAnswers ?? []
  // Choices, pairs and flashcards already show it in the question itself.
  const showSubmitted =
    submitted?.answer && question.type !== 'Flashcard' && question.type !== 'MeaningChoice'
  // A sentence the AI left unchanged is good English; a wrong one is not read aloud.
  const submittedIsGood =
    !!submitted?.answer && feedback?.correctedAnswer.trim() === submitted.answer.trim()
  const filledSentence = question.type === 'FillBlank' ? getFilledSentence(question, result) : null
  const Icon = result.isReported ? Flag : result.isCorrect ? CheckCircle2 : CircleX

  return (
    <div
      role="status"
      className={cn(
        'grid gap-3 rounded-lg border p-4 text-sm',
        result.isReported
          ? 'bg-muted/40'
          : result.isCorrect
            ? 'border-success/40 bg-success/5'
            : 'border-destructive/40 bg-destructive/5',
      )}
    >
      <p
        className={cn(
          'flex items-center gap-2 text-base font-semibold',
          !result.isReported && (result.isCorrect ? 'text-success' : 'text-destructive'),
        )}
      >
        <Icon className="size-5 shrink-0" />
        {getHeading(question, result)}
      </p>

      {showSubmitted && (
        <Row label="Câu trả lời của bạn">
          {submittedIsGood ? (
            <Sentence text={submitted.answer ?? ''} label="câu trả lời" />
          ) : (
            submitted.answer
          )}
        </Row>
      )}
      {mainAnswer && (
        <Row label="Đáp án">
          <span className="font-semibold">{mainAnswer}</span>
          {otherAnswers.length > 0 && (
            <span className="text-muted-foreground"> (hoặc {otherAnswers.join(', ')})</span>
          )}
        </Row>
      )}
      {filledSentence && (
        <Row label="Câu hoàn chỉnh">
          <Sentence text={filledSentence} label="câu hoàn chỉnh" />
        </Row>
      )}
      {answerKey.translation && <Row label="Bản dịch">{answerKey.translation}</Row>}
      {feedback && <FeedbackView feedback={feedback} answer={submitted?.answer ?? null} />}
      {answerKey.sampleAnswer && (
        <Row label="Câu mẫu (không phải đáp án duy nhất)">
          <Sentence text={answerKey.sampleAnswer} label="câu mẫu" />
        </Row>
      )}
      {result.wordIds.length > 0 && (
        <p className="flex flex-wrap gap-x-3 gap-y-1">
          <span className="text-muted-foreground">Xem trong sổ:</span>
          {result.wordIds.map((wordId) => (
            <WordLink key={wordId} wordId={wordId} />
          ))}
        </p>
      )}
      {answerKey.audioAttribution && <AudioCredits value={answerKey.audioAttribution} />}
    </div>
  )
}
