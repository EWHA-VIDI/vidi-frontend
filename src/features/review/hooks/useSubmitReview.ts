import type { ReviewDecision } from '@/features/review/types/review'

type SubmitReviewInput = {
  candidateId: number
  decision: ReviewDecision
  comment: string
}

// TODO(VIDI-112): 1차 검토 API의 orval mutation 훅으로 바꾸고, 성공하면 목록·이력 Query를 invalidate한다.
export function useSubmitReview() {
  return async (input: SubmitReviewInput) => {
    await Promise.resolve(input)
  }
}
