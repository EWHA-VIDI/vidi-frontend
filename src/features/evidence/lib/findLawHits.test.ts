import { findLawHits } from '@/features/evidence/lib/findLawHits'
import type { LawMatch } from '@/features/evidence/types/relatedLaw'

function lawMatch(type: string, ...texts: string[]): LawMatch {
  return {
    type,
    count: texts.length,
    law: { name: '법', article: '제1조', summary: '요약', url: 'https://www.law.go.kr' },
    expressions: texts.map((text) => ({ text, commentId: 'cm_1' })),
  }
}

function hitTexts(text: string, matches: LawMatch[]) {
  return findLawHits(text, matches).map(({ start, end, match }) => [
    text.slice(start, end),
    match.type,
  ])
}

it('여러 유형의 표현을 댓글에 나온 순서로 모두 찾는다', () => {
  expect(
    hitTexts('내돈내산 후기 여드름이 없어졌어요 내돈내산', [
      lawMatch('의약품', '여드름이 없어졌어요'),
      lawMatch('직접 구매', '내돈내산'),
    ]),
  ).toEqual([
    ['내돈내산', '직접 구매'],
    ['여드름이 없어졌어요', '의약품'],
    ['내돈내산', '직접 구매'],
  ])
})

it('표현이 겹치면 더 긴 표현 하나만 남긴다', () => {
  expect(
    hitTexts('여드름이 없어졌어요', [
      lawMatch('의약품', '여드름이 없어졌', '여드름이 없어졌어요', '없어졌어요'),
    ]),
  ).toEqual([['여드름이 없어졌어요', '의약품']])
})

it('일치하는 표현이 없으면 빈 배열을 돌려준다', () => {
  expect(findLawHits('좋아요', [lawMatch('직접 구매', '내돈내산', '')])).toEqual([])
})
