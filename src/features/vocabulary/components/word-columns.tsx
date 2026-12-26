import { Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import {
  createActionsColumn,
  DataTableColumnHeader,
  type DataTableColumnDef,
} from '@/components/data-table'
import { formatDateTime } from '@/utils/date'
import { PART_OF_SPEECH_CONFIG, POPULARITY_CONFIG, wordPath } from '../constants'
import type { WordSummary } from '../types'
import type { PronunciationSource } from '../utils/play-pronunciation'
import { LearnedSwitch } from './learned-switch'
import { PartOfSpeechBadge } from './part-of-speech-badge'
import { PopularityBadge } from './popularity-badge'
import { PronunciationButton } from './pronunciation-button'

export interface WordColumnActions {
  /** Loads what the listen button plays (the list has no pronunciation). */
  loadPronunciation: (word: WordSummary) => Promise<PronunciationSource | undefined>
  onEdit: (word: WordSummary) => void
  onDelete: (word: WordSummary) => void
}

/** Only `text` and `createdAt` are sortable on the server. */
export function getWordColumns(actions: WordColumnActions): DataTableColumnDef<WordSummary>[] {
  return [
    {
      id: 'text',
      accessorKey: 'text',
      meta: { label: 'Từ' },
      size: 220,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      cell: ({ row }) => (
        <div className="flex min-w-0 items-center gap-1">
          <PronunciationButton
            source={() => actions.loadPronunciation(row.original)}
            title="Nghe phát âm"
            aria-label={`Nghe phát âm "${row.original.text}"`}
          />
          <div className="grid min-w-0 gap-0.5">
            <Link
              to={wordPath(row.original.id)}
              className="truncate font-semibold text-primary hover:underline"
            >
              {row.original.text}
            </Link>
            {row.original.note && (
              <span className="truncate text-xs text-muted-foreground">{row.original.note}</span>
            )}
          </div>
        </div>
      ),
    },
    {
      id: 'partsOfSpeech',
      accessorFn: (word) => word.partsOfSpeech.join(', '),
      enableSorting: false,
      meta: {
        label: 'Từ loại',
        exportValue: (word) =>
          word.partsOfSpeech.map((pos) => PART_OF_SPEECH_CONFIG[pos].short).join(', '),
      },
      size: 160,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      cell: ({ row }) =>
        row.original.partsOfSpeech.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {row.original.partsOfSpeech.map((pos) => (
              <PartOfSpeechBadge key={pos} value={pos} />
            ))}
          </div>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: 'vietnameseMeanings',
      accessorFn: (word) => word.vietnameseMeanings.join('; '),
      enableSorting: false,
      meta: { label: 'Nghĩa' },
      size: 360,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      cell: ({ row }) =>
        row.original.vietnameseMeanings.length > 0 ? (
          <span className="line-clamp-2 whitespace-normal">
            {row.original.vietnameseMeanings.join('; ')}
          </span>
        ) : (
          <span className="text-muted-foreground">Chưa có nghĩa</span>
        ),
    },
    {
      id: 'popularity',
      accessorKey: 'popularity',
      enableSorting: false,
      meta: {
        label: 'Độ phổ biến',
        exportValue: (word) => (word.popularity ? POPULARITY_CONFIG[word.popularity].label : ''),
      },
      size: 140,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      cell: ({ row }) => <PopularityBadge value={row.original.popularity} />,
    },
    {
      id: 'isLearned',
      accessorKey: 'isLearned',
      enableSorting: false,
      meta: {
        label: 'Đã thuộc',
        exportValue: (word) => (word.isLearned ? 'Đã thuộc' : 'Chưa thuộc'),
      },
      size: 110,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      cell: ({ row }) => (
        <LearnedSwitch word={row.original} aria-label={`Đã thuộc "${row.original.text}"`} />
      ),
    },
    {
      id: 'createdAt',
      accessorKey: 'createdAt',
      meta: { label: 'Ngày thêm', exportValue: (word) => formatDateTime(word.createdAt) },
      size: 150,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      cell: ({ row }) => formatDateTime(row.original.createdAt),
    },
    createActionsColumn<WordSummary>(({ original: word }) => [
      { key: 'edit', label: 'Xem & sửa', icon: <Pencil />, onSelect: () => actions.onEdit(word) },
      { type: 'separator', key: 'sep' },
      {
        key: 'delete',
        label: 'Xoá',
        icon: <Trash2 />,
        destructive: true,
        onSelect: () => actions.onDelete(word),
      },
    ]),
  ]
}
