import { Link } from 'react-router'
import { AppAlert, AppButton } from '@/components/common'
import { AiErrorAlert, NEW_WORD_PATH } from '@/features/vocabulary'
import { toAppError } from '@/services'
import { EXERCISE_ERROR_CODES, getErrorText, isAiError } from '../utils/exercise-errors'

/** Why a session could not be generated. */
export function StartErrorAlert({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const appError = toAppError(error)
  if (isAiError(appError)) return <AiErrorAlert error={appError} onRetry={onRetry} />

  if (appError.kind === 'timeout' || appError.kind === 'network') {
    return (
      <AppAlert variant="warning" title="Chưa nhận được bài">
        {appError.message} Bài có thể đã được tạo: hãy xem mục “Đang làm dở” ở trang Bài tập trước
        khi tạo lại.
      </AppAlert>
    )
  }

  const notEnough = appError.code === EXERCISE_ERROR_CODES.notEnoughWords
  return (
    <AppAlert
      variant={notEnough ? 'warning' : 'error'}
      title={notEnough ? 'Chưa đủ từ để tạo bài' : 'Không tạo được bài'}
      action={
        notEnough ? (
          <AppButton asChild size="sm" variant="outline">
            <Link to={NEW_WORD_PATH}>Thêm từ</Link>
          </AppButton>
        ) : undefined
      }
    >
      {getErrorText(appError)}
      {notEnough && ' Hãy thêm từ, đổi chủ đề hoặc chọn dạng bài khác.'}
    </AppAlert>
  )
}
