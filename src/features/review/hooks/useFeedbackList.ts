import { MOCK_FEEDBACKS } from '@/features/review/mocks/feedbacks'
import { toPageResponse } from '@/features/review/mocks/toPageResponse'

const FEEDBACK_PAGE_SIZE = 9

type FeedbackListParams = {
  /** 화면의 페이지 번호(1부터). API에는 0부터인 값으로 보낸다 */
  page: number
  /** 후보 상세의 피드백 '전체 보기'로 들어오면 그 후보의 피드백만 본다 */
  candidateId: number | null
}

// TODO(VIDI-113): 피드백 API의 orval Query 훅으로 바꾼다. 거르기·정렬·페이지 나누기는 서버가 맡는다.
export function useFeedbackList({ page, candidateId }: FeedbackListParams) {
  const filtered = MOCK_FEEDBACKS.filter(
    (feedback) => candidateId === null || feedback.candidateId === candidateId,
  ).toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))

  return {
    data: toPageResponse(filtered, page - 1, FEEDBACK_PAGE_SIZE),
    isError: false,
    refetch: () => undefined,
  }
}
