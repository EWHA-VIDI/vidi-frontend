import { getMockCandidateDetail } from '@/features/review/mocks/candidateDetails'
import { MOCK_CANDIDATES } from '@/features/review/mocks/candidates'
import type { ReviewHistoryItem } from '@/features/review/types/review'

// TODO(VIDI-112): API 연동 PR에서 지운다.
export const MOCK_REVIEW_HISTORY: readonly ReviewHistoryItem[] = MOCK_CANDIDATES.flatMap(
  (candidate) => {
    const review = getMockCandidateDetail(candidate.id)?.review
    if (candidate.reviewStatus === 'PENDING' || !review) return []
    return [
      {
        candidateId: candidate.id,
        productName: candidate.productName,
        clusterNo: candidate.clusterNo,
        decision: candidate.reviewStatus,
        reviewedAt: review.reviewedAt,
      },
    ]
  },
)
