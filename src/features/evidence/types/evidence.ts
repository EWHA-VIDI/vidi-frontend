// TODO(VIDI-117): 증거 상세 API가 develop에 들어오면 orval 생성 타입으로 바꾼다.
type EvidenceBase = {
  /** 후보 ID이자 군집 번호 */
  candidateId: number
  productName: string
  /** 열람자 이름. 워터마크에 쓴다 */
  viewerName: string
}

/** 전체 건수는 오지 않고 다음 페이지가 있는지만 온다. */
type EvidencePage<T> = EvidenceBase & {
  content: T[]
  page: number
  size: number
  hasNext: boolean
}

/** text.slice(start, end)로 자를 수 있는 위치 */
export type TextRange = { start: number; end: number }

/** type은 관련 법령 API의 표현 유형과 같은 값이다 (예: 의약품 오인 표현) */
export type LawExpression = TextRange & { type: string }

export type EvidenceComment = {
  /** 댓글 가명 ID */
  commentId: string
  /** 군집 안에서만 쓰는 익명 계정 라벨. 작성자 정보가 없으면 null */
  accountLabel: string | null
  /** 관계 그래프와 같은 영상 라벨 */
  videoLabel: string
  minutesAfterUpload: number
  /** 가장 비슷한 다른 계정 댓글과의 유사도(0~1). 탐지기 값이 적재되기 전에는 null */
  similarity: number | null
  text: string
  /** 다른 계정 댓글에도 똑같이 나온 표현. 앞에서부터 순서대로 오고 겹치지 않는다 */
  commonExpressions: TextRange[]
  /** 관련 법령이 있는 표현. 앞에서부터 순서대로 오고 겹치지 않는다 */
  lawExpressions: LawExpression[]
}

export type CommentEvidence = EvidencePage<EvidenceComment>

export type TimeBucket = {
  /** 구간 시작(업로드 후 시간) */
  fromHour: number
  commentCount: number
}

export type TimelineEvidence = EvidenceBase & {
  bucketHours: number
  /** 댓글이 있는 구간만 이른 시간부터 온다 */
  buckets: TimeBucket[]
  /** 집중 구간 길이(시간) */
  earlyWindowHours: number
  /** 집중 구간에 달린 댓글 비율(0~1). 댓글이 없으면 null */
  earlyShare: number | null
  /** 의심 군집에 들지 않은 같은 제품 댓글의 집중 구간 비율(0~1). 그런 댓글이 없으면 null */
  baselineEarlyShare: number | null
}

export type EvidenceAccount = {
  /** 댓글 탭과 같은 익명 계정 라벨 */
  accountLabel: string
  /** 첫 댓글 시점에 채널을 만든 지 지난 일수. 수집하지 못했으면 null */
  accountAgeDays: number | null
  commentCount: number
  videoCount: number
}

export type AccountEvidence = EvidencePage<EvidenceAccount>
