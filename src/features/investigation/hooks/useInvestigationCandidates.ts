import { useQuery } from '@tanstack/react-query'

import { apiMutator, type ErrorType } from '@/api/mutator'
import {
  INVESTIGATION_CANDIDATE_PAGE_SIZE,
  type InvestigationCandidateTab,
} from '@/features/investigation/constants/investigationCandidateList'
import type {
  InvestigationCandidateSummary,
  InvestigationStatus,
} from '@/features/investigation/types/investigation'
import type { ApiError, PageResponse } from '@/types/api'

const CANDIDATES_PATH = '/api/investigator/candidates'

/** 탭·페이지와 관계없이 조사 후보 목록 전체를 가리키는 key */
export function getInvestigationCandidatesQueryKey() {
  return [CANDIDATES_PATH] as const
}

type CandidateListQuery = {
  status?: InvestigationStatus
  page: number
  size: number
}

type InvestigationCandidatesParams = {
  tab: InvestigationCandidateTab
  /** 화면의 페이지 번호(1부터). API에는 0부터인 값으로 보낸다 */
  page: number
}

// TODO(VIDI-115): 조사 후보 API가 develop에 들어오면 orval 생성 훅으로 바꾼다. key 모양은 생성 코드와 같다.
export function useInvestigationCandidates({ tab, page }: InvestigationCandidatesParams) {
  const params: CandidateListQuery = {
    status: tab === 'ALL' ? undefined : tab,
    page: page - 1,
    size: INVESTIGATION_CANDIDATE_PAGE_SIZE,
  }

  return useQuery<
    PageResponse<InvestigationCandidateSummary>,
    ErrorType<ApiError>,
    PageResponse<InvestigationCandidateSummary>,
    readonly [string, CandidateListQuery]
  >({
    queryKey: [CANDIDATES_PATH, params],
    queryFn: ({ signal }) => apiMutator({ url: CANDIDATES_PATH, method: 'GET', params, signal }),
    // 페이지만 넘길 때는 새 목록이 올 때까지 이전 목록을 둔다. 탭을 바꾸면 다른 상태의 후보가 보이지 않게 비운다.
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1].status === params.status ? previousData : undefined,
  })
}
