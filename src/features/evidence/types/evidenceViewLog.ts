// TODO(VIDI-119): 열람 기록 API가 develop에 들어오면 orval 생성 타입으로 바꾼다.
export type EvidenceView = 'COMMENTS' | 'TIMELINE' | 'ACCOUNTS'

export type EvidenceViewLog = {
  viewLogId: number
  viewerId: number
  viewerName: string
  /** 열람 시각 (ISO 8601) */
  viewedAt: string
  /** 후보 ID이자 군집 번호 */
  candidateId: number
  productName: string
  view: EvidenceView
}

/** 비운 조건은 거르지 않는다 */
export type EvidenceViewLogFilters = {
  viewerName?: string
  /** 한국 날짜 (yyyy-MM-dd), 이 날짜 포함 */
  from?: string
  /** 한국 날짜 (yyyy-MM-dd), 이 날짜 포함 */
  to?: string
  candidateId?: number
  view?: EvidenceView
}
