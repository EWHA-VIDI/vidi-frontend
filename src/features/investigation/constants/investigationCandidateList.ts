import type { FilterTabOption } from '@/components/ui/FilterTabs'
import type { InvestigationStatus } from '@/features/investigation/types/investigation'

export type InvestigationCandidateTab = 'ALL' | InvestigationStatus

export const INVESTIGATION_STATUS_LABEL: Record<InvestigationStatus, string> = {
  IN_PROGRESS: '진행 중',
  DONE: '완료',
}

export const INVESTIGATION_CANDIDATE_TABS: readonly FilterTabOption<InvestigationCandidateTab>[] = [
  { value: 'ALL', label: '전체' },
  { value: 'IN_PROGRESS', label: INVESTIGATION_STATUS_LABEL.IN_PROGRESS },
  { value: 'DONE', label: INVESTIGATION_STATUS_LABEL.DONE },
]

export const INVESTIGATION_CANDIDATE_EMPTY_TITLE: Record<InvestigationCandidateTab, string> = {
  ALL: '전달받은 후보 없음',
  IN_PROGRESS: '진행 중인 후보 없음',
  DONE: '완료한 후보 없음',
}

// 행 높이가 같은 검토 이력(A4)처럼 1440×1024에서 스크롤 없이 페이지 버튼까지 보이는 개수
export const INVESTIGATION_CANDIDATE_PAGE_SIZE = 11
