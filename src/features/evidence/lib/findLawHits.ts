import type { TextRange } from '@/features/evidence/types/evidence'
import type { LawMatch } from '@/features/evidence/types/relatedLaw'

export type LawHit = TextRange & { match: LawMatch }

/**
 * 댓글에서 관련 법령 표현이 나온 위치를 앞에서부터 찾는다.
 * API는 같은 표현을 처음 나온 댓글 하나로만 알려 주므로, 같은 표현을 쓴 다른 댓글도 찾도록 글자로 비교한다.
 */
export function findLawHits(text: string, matches: readonly LawMatch[]): LawHit[] {
  const hits: LawHit[] = []
  for (const match of matches) {
    for (const expression of match.expressions) {
      if (expression.text === '') continue
      let start = text.indexOf(expression.text)
      while (start !== -1) {
        const end = start + expression.text.length
        hits.push({ start, end, match })
        start = text.indexOf(expression.text, end)
      }
    }
  }

  // 겹치면 먼저 시작하고 더 긴 표현만 남긴다.
  hits.sort((a, b) => a.start - b.start || b.end - a.end)
  return hits.filter((hit, index) => hits.slice(0, index).every((other) => other.end <= hit.start))
}
