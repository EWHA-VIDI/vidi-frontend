import { useQuery } from '@tanstack/react-query'

import { apiMutator, type ErrorType } from '@/api/mutator'
import { VIEW_LOG_PAGE_SIZE } from '@/features/evidence/constants/evidenceViewLog'
import type {
  EvidenceViewLog,
  EvidenceViewLogFilters,
} from '@/features/evidence/types/evidenceViewLog'
import type { ApiError, PageResponse } from '@/types/api'

const VIEW_LOGS_PATH = '/api/admin/evidence-view-logs'

type ViewLogQuery = EvidenceViewLogFilters & { page: number; size: number }

function hasSameFilters(a: ViewLogQuery, b: ViewLogQuery) {
  return (
    a.viewerName === b.viewerName &&
    a.from === b.from &&
    a.to === b.to &&
    a.candidateId === b.candidateId &&
    a.view === b.view
  )
}

// TODO(VIDI-119): 열람 기록 API가 develop에 들어오면 orval 생성 훅으로 바꾼다. key 모양은 생성 코드와 같다.
/** page는 화면의 페이지 번호(1부터)다. API에는 0부터인 값으로 보낸다. */
export function useEvidenceViewLogs(filters: EvidenceViewLogFilters, page: number) {
  const params: ViewLogQuery = { ...filters, page: page - 1, size: VIEW_LOG_PAGE_SIZE }

  return useQuery<
    PageResponse<EvidenceViewLog>,
    ErrorType<ApiError>,
    PageResponse<EvidenceViewLog>,
    readonly [string, ViewLogQuery]
  >({
    queryKey: [VIEW_LOGS_PATH, params],
    queryFn: ({ signal }) => apiMutator({ url: VIEW_LOGS_PATH, method: 'GET', params, signal }),
    // 페이지만 넘길 때는 이전 목록을 둔다. 조건을 바꾸면 맞지 않는 기록이 보이지 않게 비운다.
    placeholderData: (previousData, previousQuery) =>
      previousQuery && hasSameFilters(previousQuery.queryKey[1], params) ? previousData : undefined,
  })
}
