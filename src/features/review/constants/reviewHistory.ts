import type { FilterTabOption } from '@/components/ui/FilterTabs'
import type { SelectOption } from '@/components/ui/Select'
import type { ReviewHistoryItem } from '@/features/review/types/review'

export type ReviewHistoryTab = 'ALL' | ReviewHistoryItem['decision']
export type ReviewHistorySort = 'RECENT'

export const REVIEW_HISTORY_TABS: readonly FilterTabOption<ReviewHistoryTab>[] = [
  { value: 'ALL', label: '전체' },
  { value: 'FORWARDED', label: '전달' },
  { value: 'EXCLUDED', label: '제외' },
]

export const REVIEW_HISTORY_SORT_VALUES: readonly ReviewHistorySort[] = ['RECENT']

export const REVIEW_HISTORY_SORTS: readonly SelectOption[] = [
  { value: 'RECENT', label: '최근 검토 순' },
]

export const REVIEW_HISTORY_EMPTY_TITLE: Record<ReviewHistoryTab, string> = {
  ALL: '아직 처리한 후보가 없습니다',
  FORWARDED: '전달한 후보가 없습니다',
  EXCLUDED: '제외한 후보가 없습니다',
}

export const REVIEW_HISTORY_PAGE_SIZE = 11
