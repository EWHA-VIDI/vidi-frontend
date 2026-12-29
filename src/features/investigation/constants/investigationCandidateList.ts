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

export const INVESTIGATION_CANDIDATE_EMPTY: Record<
  InvestigationCandidateTab,
  { title: string; description: string }
> = {
  ALL: {
    title: '전달받은 조사 후보가 없습니다',
    description: '관리자가 후보를 전달하면 최근에 전달한 순으로 여기에 표시됩니다.',
  },
  IN_PROGRESS: {
    title: '진행 중인 조사 후보가 없습니다',
    description: '아직 조사 결과를 저장하지 않은 후보가 여기에 표시됩니다.',
  },
  DONE: {
    title: '조사를 완료한 후보가 없습니다',
    description: '조사 결과를 저장한 후보가 여기에 표시됩니다.',
  },
}

export const INVESTIGATION_CANDIDATE_PAGE_SIZE = 9
