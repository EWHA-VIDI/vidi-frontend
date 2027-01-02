import {
  CANDIDATE_PAGE_SIZE,
  type CandidateSort,
  type CandidateTab,
} from '@/features/review/constants/candidateList'
import { MOCK_CANDIDATES } from '@/features/review/mocks/candidates'
import { toPageResponse } from '@/features/review/mocks/toPageResponse'
import type { CandidateSummary } from '@/features/review/types/review'

type CandidateListParams = {
  tab: CandidateTab
  sort: CandidateSort
  /** 화면의 페이지 번호(1부터). API에는 0부터인 값으로 보낸다 */
  page: number
}

function compareCandidates(a: CandidateSummary, b: CandidateSummary) {
  // 피그마 A2처럼 검토 대기 후보를 처리한 후보보다 먼저 둔다.
  const pendingOrder = Number(b.reviewStatus === 'PENDING') - Number(a.reviewStatus === 'PENDING')
  if (pendingOrder !== 0) return pendingOrder
  return b.score - a.score || b.detectedAt.localeCompare(a.detectedAt)
}

// TODO(VIDI-111): 목록 API의 orval Query 훅으로 바꾼다. 거르기·정렬·페이지 나누기는 서버가 맡는다.
export function useCandidateList({ tab, page }: CandidateListParams) {
  const filtered = MOCK_CANDIDATES.filter(
    (candidate) => tab === 'ALL' || candidate.reviewStatus === tab,
  ).toSorted(compareCandidates)

  return {
    data: toPageResponse(filtered, page - 1, CANDIDATE_PAGE_SIZE),
    isError: false,
    refetch: () => undefined,
  }
}
