import type { ReactNode } from 'react'
import { FORM_TYPE_CONFIG, PART_OF_SPEECH_CONFIG } from '@/features/vocabulary'
import type { AnswerDraft, AnswerRequest, Question } from '../types'
import { DictationPlayer } from './dictation-player'
import { FlashcardBody } from './flashcard-body'
import { MatchPairsBody } from './match-pairs-body'
import { MeaningChoiceBody } from './meaning-choice-body'
import { TextAnswer } from './text-answer'

export interface QuestionBodyProps {
  question: Question
  draft: AnswerDraft
  onDraftChange: (draft: AnswerDraft) => void
  /** Submits the draft. */
  onSubmit: () => void
  /** Submits an answer directly (flashcards have no "Kiểm tra" step). */
  onAnswer: (body: AnswerRequest) => void
  /** Not answered yet and the session is still open. */
  open: boolean
  submitting: boolean
}

function Prompt({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="grid gap-1 rounded-xl bg-muted/40 p-5 text-center">
      <p className="text-xl font-semibold break-words">{children}</p>
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  )
}

/** The question and its input, by type. The graded answer is shown by QuestionResultPanel. */
export function QuestionBody({
  question,
  draft,
  onDraftChange,
  onSubmit,
  onAnswer,
  open,
  submitting,
}: QuestionBodyProps) {
  const editable = open && !submitting
  const setAnswer = (answer: string) => onDraftChange({ ...draft, answer })
  const textAnswer = (multiline = false) =>
    open && (
      <TextAnswer
        value={draft.answer}
        onChange={setAnswer}
        onSubmit={onSubmit}
        disabled={submitting}
        multiline={multiline}
      />
    )

  switch (question.type) {
    case 'Flashcard':
      return (
        <FlashcardBody
          question={question}
          editable={open}
          submitting={submitting}
          onAnswer={(answer) => onAnswer({ answer })}
        />
      )
    case 'MeaningChoice': {
      const { word, partOfSpeech } = question.content
      return (
        <>
          <Prompt hint={PART_OF_SPEECH_CONFIG[partOfSpeech].label}>{word}</Prompt>
          <MeaningChoiceBody
            question={question}
            value={draft.answer}
            editable={editable}
            onChange={setAnswer}
            onSubmit={onSubmit}
          />
        </>
      )
    }
    case 'MatchPairs':
      return (
        <MatchPairsBody
          question={question}
          value={draft.pairs}
          editable={editable}
          onChange={(pairs) => onDraftChange({ ...draft, pairs })}
        />
      )
    case 'TypeWord': {
      const { meaning, partOfSpeech } = question.content
      return (
        <>
          <Prompt hint={PART_OF_SPEECH_CONFIG[partOfSpeech].label}>{meaning}</Prompt>
          {textAnswer()}
        </>
      )
    }
    case 'Dictation':
      return (
        <>
          <DictationPlayer {...question.content} />
          {textAnswer()}
        </>
      )
    case 'WordForm': {
      const { word, formType } = question.content
      return (
        <>
          <Prompt hint={`Dạng cần viết: ${FORM_TYPE_CONFIG[formType].label}`}>{word}</Prompt>
          {textAnswer()}
        </>
      )
    }
    case 'FillBlank': {
      const { sentence, meaning, partOfSpeech } = question.content
      return (
        <>
          <Prompt hint={`${meaning} (${PART_OF_SPEECH_CONFIG[partOfSpeech].label.toLowerCase()})`}>
            {sentence}
          </Prompt>
          {textAnswer()}
        </>
      )
    }
    case 'TranslateSentence': {
      const { vietnameseText, requiredWord, partOfSpeech, meaning } = question.content
      return (
        <>
          <Prompt
            hint={
              <>
                Phải dùng từ <strong className="text-foreground">{requiredWord}</strong> (
                {PART_OF_SPEECH_CONFIG[partOfSpeech].label.toLowerCase()}): {meaning}
              </>
            }
          >
            {vietnameseText}
          </Prompt>
          {textAnswer(true)}
        </>
      )
    }
    case 'MakeSentence': {
      const { word, partOfSpeech, meaning } = question.content
      return (
        <>
          <Prompt hint={`${PART_OF_SPEECH_CONFIG[partOfSpeech].label}: ${meaning}`}>{word}</Prompt>
          {textAnswer(true)}
        </>
      )
    }
  }
}
