import { AppTooltip } from '@/components/common'
import { cn } from '@/lib/utils'
import { highlightIssues } from '../utils/highlight-issues'

interface Issue<TType extends string> {
  type: TType
  original: string
  suggestion: string
  explanation: string
}

export interface HighlightedTextProps<TType extends string> {
  text: string
  issues: Issue<TType>[]
  config: Record<TType, { label: string; highlight: string }>
  /** Issue whose color wins when several overlap (default: the first). */
  mainIssue?: (issue: Issue<TType>) => boolean
}

/**
 * Text with the `original` part of each issue highlighted (first occurrence,
 * skipped when not found). Hover / focus: suggestion + explanation.
 */
export function HighlightedText<TType extends string>({
  text,
  issues,
  config,
  mainIssue,
}: HighlightedTextProps<TType>) {
  return (
    <p className="leading-7 whitespace-pre-wrap">
      {highlightIssues(text, issues).map((segment, index) => {
        if (segment.issues.length === 0) return <span key={index}>{segment.text}</span>
        const main =
          (mainIssue && segment.issues.find((issue) => mainIssue(issue))) ?? segment.issues[0]
        return (
          <AppTooltip
            key={index}
            content={
              <div className="grid max-w-xs gap-1">
                {segment.issues.map((issue, i) => (
                  <span key={i}>
                    <strong>{config[issue.type].label}:</strong> {issue.suggestion} —{' '}
                    {issue.explanation}
                  </span>
                ))}
              </div>
            }
          >
            <mark
              tabIndex={0}
              className={cn(
                'rounded-sm px-0.5 text-inherit underline decoration-wavy underline-offset-4',
                main && config[main.type].highlight,
              )}
            >
              {segment.text}
            </mark>
          </AppTooltip>
        )
      })}
    </p>
  )
}
