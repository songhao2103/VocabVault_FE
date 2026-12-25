import { Link } from 'react-router'
import { useWord, wordPath } from '@/features/vocabulary'
import { isAppErrorKind } from '@/services'

/** Opens the word in a new tab, so the exercise stays where it is. */
export function WordLink({ wordId }: { wordId: string }) {
  const { data, error } = useWord(wordId)
  // The session is a snapshot: the word may have been deleted since.
  if (isAppErrorKind(error, 'not_found')) {
    return <span className="text-muted-foreground">Từ đã bị xoá khỏi sổ</span>
  }
  return (
    <Link
      to={wordPath(wordId)}
      target="_blank"
      className="text-primary underline underline-offset-4"
    >
      {data?.text ?? 'Mở từ'}
    </Link>
  )
}
