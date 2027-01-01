import {
  REVIEW_HISTORY_PAGE_SIZE,
  type ReviewHistorySort,
  type ReviewHistoryTab,
} from '@/features/review/constants/reviewHistory'
import { MOCK_REVIEW_HISTORY } from '@/features/review/mocks/reviewHistory'
import { toPageResponse } from '@/features/review/mocks/toPageResponse'

type ReviewHistoryParams = {
  tab: ReviewHistoryTab
  sort: ReviewHistorySort
  /** 화면의 페이지 번호(1부터). API에는 0부터인 값으로 보낸다 */
  page: number
}

// TODO(VIDI-112): 검토 이력 API의 orval Query 훅으로 바꾼다. 거르기·정렬·페이지 나누기는 서버가 맡는다.
export function useReviewHistory({ tab, page }: ReviewHistoryParams) {
  const filtered = MOCK_REVIEW_HISTORY.filter(
    (item) => tab === 'ALL' || item.decision === tab,
  ).toSorted((a, b) => b.reviewedAt.localeCompare(a.reviewedAt))

  return {
    data: toPageResponse(filtered, page - 1, REVIEW_HISTORY_PAGE_SIZE),
    isError: false,
    refetch: () => undefined,
  }
}
