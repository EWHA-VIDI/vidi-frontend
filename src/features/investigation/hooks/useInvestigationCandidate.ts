import { useQuery } from '@tanstack/react-query'

import { apiMutator, type ErrorType } from '@/api/mutator'
import type { InvestigationCandidateDetail } from '@/features/investigation/types/investigation'
import type { ApiError } from '@/types/api'

// TODO(VIDI-115): 조사 후보 API가 develop에 들어오면 orval 생성 훅으로 바꾼다. key 모양은 생성 코드와 같다.
export function useInvestigationCandidate(candidateId: number, options: { enabled: boolean }) {
  const url = `/api/investigator/candidates/${candidateId}`

  return useQuery<InvestigationCandidateDetail, ErrorType<ApiError>>({
    queryKey: [url],
    queryFn: ({ signal }) => apiMutator({ url, method: 'GET', signal }),
    enabled: options.enabled,
  })
}
