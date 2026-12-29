import { Fragment } from 'react'

import { findLawHits } from '@/features/evidence/lib/findLawHits'
import type { TextRange } from '@/features/evidence/types/evidence'
import type { LawMatch } from '@/features/evidence/types/relatedLaw'
import { cn } from '@/lib/cn'

type EvidenceCommentTextProps = {
  text: string
  commonExpressions: readonly TextRange[]
  lawMatches: readonly LawMatch[]
  /** 관련 법령에서 선택한 표현 유형 */
  selectedLawType?: string
  onSelectLaw: (type: string) => void
}

type CommonTextProps = TextRange & {
  text: string
  commonExpressions: readonly TextRange[]
  markClassName: string
}

/** text의 start부터 end까지를 공통 표현에 밑줄을 그어 보여 준다. */
function CommonText({ text, start, end, commonExpressions, markClassName }: CommonTextProps) {
  const ranges = commonExpressions
    .map((range) => ({ start: Math.max(range.start, start), end: Math.min(range.end, end) }))
    .filter((range) => range.start < range.end)

  return (
    <>
      {ranges.map((range, index) => (
        <Fragment key={range.start}>
          {text.slice(ranges[index - 1]?.end ?? start, range.start)}
          <mark
            className={cn(
              'bg-transparent underline decoration-ink-400 underline-offset-4',
              markClassName,
            )}
          >
            {text.slice(range.start, range.end)}
          </mark>
        </Fragment>
      ))}
      {text.slice(ranges.at(-1)?.end ?? start, end)}
    </>
  )
}

/** 다른 계정 댓글에도 나온 표현과 관련 법령이 있는 표현을 표시한 댓글 원문 */
export function EvidenceCommentText({
  text,
  commonExpressions,
  lawMatches,
  selectedLawType,
  onSelectLaw,
}: EvidenceCommentTextProps) {
  const hits = findLawHits(text, lawMatches)
  const common = { text, commonExpressions }
  const plainMark = 'font-semibold text-ink-900'

  return (
    <p className="leading-[1.55] wrap-anywhere whitespace-pre-wrap text-ink-700">
      {hits.map(({ start, end, match }, index) => (
        <Fragment key={start}>
          <CommonText
            {...common}
            start={hits[index - 1]?.end ?? 0}
            end={start}
            markClassName={plainMark}
          />
          <button
            type="button"
            title={`${match.law.name} ${match.law.article}`}
            aria-pressed={match.type === selectedLawType}
            className="inline cursor-pointer rounded-[3px] bg-canvas px-0.5 text-left font-medium text-brand select-none hover:bg-line focus-visible:outline-2 focus-visible:outline-primary-600"
            onClick={() => onSelectLaw(match.type)}
          >
            <CommonText {...common} start={start} end={end} markClassName="text-inherit" />
          </button>
        </Fragment>
      ))}
      <CommonText
        {...common}
        start={hits.at(-1)?.end ?? 0}
        end={text.length}
        markClassName={plainMark}
      />
    </p>
  )
}
