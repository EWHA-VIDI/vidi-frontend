import { MOCK_CANDIDATES } from '@/features/review/mocks/candidates'
import type { CandidateDetail } from '@/features/review/types/review'

// TODO(VIDI-111): API 연동 PR에서 지운다. 피그마 A3 예시 데이터를 옮겼다.
const VIDEOS = [
  { label: 'V1', accountCount: 4 },
  { label: 'V2', accountCount: 3 },
  { label: 'V3', accountCount: 3 },
  { label: 'V4', accountCount: 2 },
  { label: 'V5', accountCount: 2 },
  { label: 'V6', accountCount: 1 },
] as const

const OVERRIDES: Record<number, Partial<CandidateDetail>> = {
  15: { signals: { account: 81, sentence: 84, time: 66 } },
  12: {
    signals: { account: 88, sentence: 94, time: 81 },
    review: {
      comment: '유사 문장이 V1과 V2 업로드 직후에 집중. 신규 계정 4개 우선 확인 필요.',
      reviewerName: '서지안',
      reviewedAt: '2026-11-05T10:00:00+09:00',
    },
    feedbacks: [
      {
        id: 1,
        message: '같은 계정으로 묶인 근거를 찾기 어렵습니다.',
        authorName: '한도윤',
        createdAt: '2026-11-06T10:00:00+09:00',
      },
    ],
  },
  13: {
    feedbacks: [
      {
        id: 2,
        message: 'V3 영상 댓글 원문도 함께 볼 수 있으면 좋겠습니다.',
        authorName: '박서연',
        createdAt: '2026-11-05T10:00:00+09:00',
      },
    ],
  },
  9: {
    feedbacks: [
      {
        id: 3,
        message: '시간 신호 기준을 조금 더 설명하십시오.',
        authorName: '한도윤',
        createdAt: '2026-10-30T10:00:00+09:00',
      },
    ],
  },
  8: {
    signals: { account: 61, sentence: 74, time: 66 },
    review: {
      comment: '같은 제품의 일반 후기와 패턴 차이가 작음',
      reviewerName: '서지안',
      reviewedAt: '2026-10-26T10:00:00+09:00',
    },
  },
}

export function getMockCandidateDetail(id: number): CandidateDetail | undefined {
  const summary = MOCK_CANDIDATES.find((candidate) => candidate.id === id)
  if (!summary) return undefined

  return {
    ...summary,
    sameProductClusters: MOCK_CANDIDATES.filter(
      (candidate) => candidate.productName === summary.productName && candidate.id !== id,
    ).map(({ id: clusterId, clusterNo }) => ({ id: clusterId, clusterNo })),
    signals: { account: 70, sentence: 72, time: 64 },
    videos: VIDEOS,
    moreVideoCount: 3,
    review:
      summary.reviewStatus === 'PENDING'
        ? null
        : {
            comment: '검토 의견 예시입니다.',
            reviewerName: '서지안',
            reviewedAt: summary.detectedAt,
          },
    feedbacks: [],
    ...OVERRIDES[id],
  }
}
