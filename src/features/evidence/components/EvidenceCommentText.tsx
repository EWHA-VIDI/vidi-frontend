import { Fragment } from 'react'

import type { LawExpression, TextRange } from '@/features/evidence/types/evidence'
import type { LawMatch } from '@/features/evidence/types/relatedLaw'
import { cn } from '@/lib/cn'

type EvidenceCommentTextProps = {
  text: string
  commonExpressions: readonly TextRange[]
  lawExpressions: readonly LawExpression[]
  lawMatches: readonly LawMatch[]
  /** 관련 법령에서 선택한 표현 유형 */
  selectedLawType?: string
  onSelectLaw: (type: string) => void
}

type CommonTextProps = TextRange & {
  text: string
  commonExpressions: readonly TextRange[]
}

const LAW_CLASS = 'rounded-[3px] bg-canvas px-0.5 font-medium text-brand'

/** text의 start부터 end까지를 공통 표현을 굵게 해서 보여 준다. */
function CommonText({ text, start, end, commonExpressions }: CommonTextProps) {
  const ranges = commonExpressions
    .map((range) => ({ start: Math.max(range.start, start), end: Math.min(range.end, end) }))
    .filter((range) => range.start < range.end)

  return (
    <>
      {ranges.map((range, index) => (
        <Fragment key={range.start}>
          {text.slice(ranges[index - 1]?.end ?? start, range.start)}
          <mark className="bg-transparent font-semibold text-ink-900">
            {text.slice(range.start, range.end)}
          </mark>
        </Fragment>
      ))}
      {text.slice(ranges.at(-1)?.end ?? start, end)}
    </>
  )
}

/** 다른 계정 댓글에도 나온 표현과 관련 법령이 있는 표현을 표시한 댓글 원문. 둘이 겹치면 법령 표현으로만 표시한다. */
export function EvidenceCommentText({
  text,
  commonExpressions,
  lawExpressions,
  lawMatches,
  selectedLawType,
  onSelectLaw,
}: EvidenceCommentTextProps) {
  const common = { text, commonExpressions }

  return (
    <p className="leading-[1.55] wrap-anywhere whitespace-pre-wrap text-ink-700">
      {lawExpressions.map(({ start, end, type }, index) => {
        const law = lawMatches.find((match) => match.type === type)?.law
        const expression = text.slice(start, end)
        return (
          <Fragment key={start}>
            <CommonText {...common} start={lawExpressions[index - 1]?.end ?? 0} end={start} />
            {law ? (
              <button
                type="button"
                title={`${law.name} ${law.article}`}
                aria-pressed={type === selectedLawType}
                className={cn(
                  LAW_CLASS,
                  'inline cursor-pointer text-left select-none hover:bg-line focus-visible:outline-2 focus-visible:outline-primary-600',
                )}
                onClick={() => onSelectLaw(type)}
              >
                {expression}
              </button>
            ) : (
              // 법령을 불러오지 못하면 고를 조항이 없으므로 표시만 한다.
              <mark className={LAW_CLASS}>{expression}</mark>
            )}
          </Fragment>
        )
      })}
      <CommonText {...common} start={lawExpressions.at(-1)?.end ?? 0} end={text.length} />
    </p>
  )
}
