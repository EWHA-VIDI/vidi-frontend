import type { FilterTabOption } from '@/components/ui/FilterTabs'
import type { SelectOption } from '@/components/ui/Select'
import type { ReviewStatus } from '@/features/review/types/review'

export type CandidateTab = 'ALL' | ReviewStatus
export type CandidateSort = 'SCORE'

export const CANDIDATE_TABS: readonly FilterTabOption<CandidateTab>[] = [
  { value: 'ALL', label: '전체' },
  { value: 'PENDING', label: '검토 대기' },
  { value: 'FORWARDED', label: '전달' },
  { value: 'EXCLUDED', label: '제외' },
]

export const CANDIDATE_SORTS: readonly SelectOption[] = [{ value: 'SCORE', label: '점수 높은 순' }]

export const CANDIDATE_EMPTY_TITLE: Record<CandidateTab, string> = {
  ALL: '검토할 탐지 후보가 없습니다',
  PENDING: '검토 대기 중인 후보가 없습니다',
  FORWARDED: '전달한 후보가 없습니다',
  EXCLUDED: '제외한 후보가 없습니다',
}

export const CANDIDATE_PAGE_SIZE = 9
