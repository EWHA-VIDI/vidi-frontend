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
