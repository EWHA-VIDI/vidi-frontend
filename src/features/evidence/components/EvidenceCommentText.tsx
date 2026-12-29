import { Fragment } from 'react'

import type { TextRange } from '@/features/evidence/types/evidence'

type EvidenceCommentTextProps = {
  text: string
  commonExpressions: readonly TextRange[]
}

/** 다른 계정 댓글에도 나온 표현을 굵은 글씨와 밑줄로 표시한 댓글 원문 */
export function EvidenceCommentText({ text, commonExpressions }: EvidenceCommentTextProps) {
  return (
    <p className="leading-[1.55] wrap-anywhere whitespace-pre-wrap text-ink-700">
      {commonExpressions.map(({ start, end }, index) => (
        <Fragment key={start}>
          {text.slice(commonExpressions[index - 1]?.end ?? 0, start)}
          <mark className="bg-transparent font-semibold text-ink-900 underline decoration-ink-400 underline-offset-4">
            {text.slice(start, end)}
          </mark>
        </Fragment>
      ))}
      {text.slice(commonExpressions.at(-1)?.end ?? 0)}
    </p>
  )
}
