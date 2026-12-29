import type { FilterTabOption } from '@/components/ui/FilterTabs'
import type { EvidenceView } from '@/features/evidence/types/evidenceViewLog'

export const EVIDENCE_VIEW_LABEL: Record<EvidenceView, string> = {
  COMMENTS: '댓글',
  TIMELINE: '시간',
  ACCOUNTS: '계정',
}

export const EVIDENCE_VIEWS: readonly EvidenceView[] = ['COMMENTS', 'TIMELINE', 'ACCOUNTS']

/** CUSTOM은 날짜 선택으로 직접 고른 기간이라 탭이 없다 */
export type ViewLogPeriod = 'ALL' | 'TODAY' | 'LAST_7_DAYS' | 'CUSTOM'

export const VIEW_LOG_PERIOD_TABS: readonly FilterTabOption<ViewLogPeriod>[] = [
  { value: 'ALL', label: '전체' },
  { value: 'TODAY', label: '오늘' },
  { value: 'LAST_7_DAYS', label: '최근 7일' },
]

// 행 높이가 같은 조사 후보(I1)처럼 1440×1024에서 스크롤 없이 페이지 버튼까지 보이는 개수
export const VIEW_LOG_PAGE_SIZE = 11
