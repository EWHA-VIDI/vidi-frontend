import type { FeedbackItem } from '@/features/review/types/review'

// TODO(VIDI-113): API 연동 PR에서 지운다. 피그마 A5 예시 데이터를 옮겼다.
export const MOCK_FEEDBACKS: readonly FeedbackItem[] = [
  {
    id: 1,
    candidateId: 12,
    productName: '루미에 앰플 세럼',
    clusterNo: 12,
    message: '같은 계정으로 묶인 근거를 찾기 어렵습니다.',
    authorName: '한도윤',
    createdAt: '2026-11-06T10:00:00+09:00',
  },
  {
    id: 2,
    candidateId: 13,
    productName: '데일리핏 커버 쿠션',
    clusterNo: 13,
    message: 'V3 영상 댓글 원문도 함께 볼 수 있으면 좋겠습니다.',
    authorName: '박서연',
    createdAt: '2026-11-05T10:00:00+09:00',
  },
  {
    id: 3,
    candidateId: 9,
    productName: '시카 리페어 크림',
    clusterNo: 9,
    message: '시간 신호 기준을 조금 더 설명하십시오.',
    authorName: '한도윤',
    createdAt: '2026-10-30T10:00:00+09:00',
  },
]
