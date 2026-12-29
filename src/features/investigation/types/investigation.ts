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
