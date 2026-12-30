// TODO(VIDI-118): 관련 법령 API가 develop에 들어오면 orval 생성 타입으로 바꾼다.
export type Law = {
  name: string
  /** 조항 (예: 제13조 제1항 제1호) */
  article: string
  summary: string
  /** 국가법령정보센터 원문 링크 */
  url: string
}

export type CommonLaw = Law & {
  /** 무엇에 관한 조항인지 알려 주는 짧은 제목 (예: 경제적 이해관계 공개) */
  title: string
}

export type LawMatch = {
  /** 표현 유형 (예: 의약품 오인 표현) */
  type: string
  /** 이 유형 표현이 나온 댓글 수 */
  count: number
  law: Law
  /** 서로 다른 실제 표현. 최대 5개 */
  expressions: { text: string; commentId: string }[]
}

export type RelatedLaws = {
  /** 이 군집에서 찾은 표현. 댓글 수가 많은 순서로 오고 없으면 빈 배열 */
  matches: LawMatch[]
  /** 모든 후보에 공통으로 보여 주는 법령과 심사지침 */
  commonLaws: CommonLaw[]
}
