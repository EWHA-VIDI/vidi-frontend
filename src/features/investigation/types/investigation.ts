// TODO(VIDI-115): 조사 후보 API가 develop에 들어오면 orval 생성 타입으로 바꾼다.
export type InvestigationStatus = 'IN_PROGRESS' | 'DONE'

export type InvestigationCandidateSummary = {
  /** 후보 ID이자 군집 번호 */
  candidateId: number
  productId: number
  productName: string
  score: number
  /** 한국 날짜 (yyyy-MM-dd) */
  forwardedAt: string
  /** 본인 조사 결과 저장 여부 */
  investigated: boolean
}

export type InvestigationResult = 'SUSPECTED' | 'NOT_AD' | 'HOLD'

export type CandidateSignal = {
  /** 신호 점수(0~100). 적재된 신호값이 없으면 null */
  score: number | null
  /** 수치 근거 문장 */
  evidences: string[]
}

export type CandidateSignals = {
  account: CandidateSignal
  sentence: CandidateSignal
  time: CandidateSignal
}

export type MyInvestigation = {
  result: InvestigationResult
  /** 판단 근거 */
  reason: string
  /** 마지막 저장 일시 (ISO 8601) */
  savedAt: string
}

export type InvestigationCandidateDetail = {
  /** 후보 ID이자 군집 번호 */
  candidateId: number
  productId: number
  productName: string
  score: number
  /** 전달 일시 (ISO 8601) */
  forwardedAt: string
  forwardedBy: string
  /** 관리자가 1차 검토에서 남긴 의견 */
  adminMemo: string
  /** 같은 제품의 다른 후보. 전달된 후보만 온다 */
  sameProductClusters: { candidateId: number }[]
  signals: CandidateSignals
  graph: {
    /** 계정 수가 많은 순으로 최대 6개 */
    videos: { label: string; videoId: string; title: string; accountCount: number }[]
    moreVideoCount: number
  }
  /** 본인 조사 결과. 저장 전이면 null */
  investigation: MyInvestigation | null
}
