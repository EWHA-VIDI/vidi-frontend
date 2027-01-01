// TODO(VIDI-111): 탐지 후보 API가 생기면 orval 생성 타입으로 바꾼다.
export type ReviewStatus = 'PENDING' | 'FORWARDED' | 'EXCLUDED'

export type CandidateSummary = {
  id: number
  productName: string
  clusterNo: number
  score: number
  detectedAt: string
  reviewStatus: ReviewStatus
}

export type ReviewDecision = 'FORWARD' | 'EXCLUDE'

export type RelatedVideo = {
  label: string
  accountCount: number
}

export type CandidateFeedback = {
  id: number
  message: string
  authorName: string
  createdAt: string
}

export type CandidateDetail = CandidateSummary & {
  sameProductClusters: readonly { id: number; clusterNo: number }[]
  signals: { account: number; sentence: number; time: number }
  videos: readonly RelatedVideo[]
  moreVideoCount: number
  review: { comment: string; reviewerName: string; reviewedAt: string } | null
  feedbacks: readonly CandidateFeedback[]
}

export type ReviewHistoryItem = {
  candidateId: number
  productName: string
  clusterNo: number
  decision: Exclude<ReviewStatus, 'PENDING'>
  reviewedAt: string
}

export type FeedbackItem = CandidateFeedback & {
  candidateId: number
  productName: string
  clusterNo: number
}
