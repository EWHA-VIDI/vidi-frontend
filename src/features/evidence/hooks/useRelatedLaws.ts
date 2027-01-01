import { useQuery } from '@tanstack/react-query'

import { apiMutator, type ErrorType } from '@/api/mutator'
import type { RelatedLaws } from '@/features/evidence/types/relatedLaw'
import type { ApiError } from '@/types/api'

// TODO(VIDI-118): 관련 법령 API가 develop에 들어오면 orval 생성 훅으로 바꾼다. key 모양은 생성 코드와 같다.
export function useRelatedLaws(candidateId: number, { enabled }: { enabled: boolean }) {
  const url = `/api/candidates/${candidateId}/evidence/laws`

  return useQuery<RelatedLaws, ErrorType<ApiError>>({
    queryKey: [url],
    queryFn: ({ signal }) => apiMutator({ url, method: 'GET', signal }),
    enabled,
  })
}
