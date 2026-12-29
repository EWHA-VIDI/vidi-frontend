import { useQuery } from '@tanstack/react-query'

import { apiMutator, type ErrorType } from '@/api/mutator'
import type { InvestigationCandidateDetail } from '@/features/investigation/types/investigation'
import type { ApiError } from '@/types/api'

export function getInvestigationCandidateQueryKey(candidateId: number) {
  return [`/api/investigator/candidates/${candidateId}`] as const
}

// TODO(VIDI-115): 조사 후보 API가 develop에 들어오면 orval 생성 훅으로 바꾼다. key 모양은 생성 코드와 같다.
export function useInvestigationCandidate(candidateId: number, options: { enabled: boolean }) {
  const queryKey = getInvestigationCandidateQueryKey(candidateId)

  return useQuery<InvestigationCandidateDetail, ErrorType<ApiError>>({
    queryKey,
    queryFn: ({ signal }) => apiMutator({ url: queryKey[0], method: 'GET', signal }),
    enabled: options.enabled,
  })
}
