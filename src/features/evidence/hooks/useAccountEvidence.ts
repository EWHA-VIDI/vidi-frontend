import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { apiMutator, type ErrorType } from '@/api/mutator'
import type { AccountEvidence } from '@/features/evidence/types/evidence'
import type { ApiError } from '@/types/api'

type AccountEvidenceOptions = {
  /** 화면의 페이지 번호(1부터). API에는 0부터인 값으로 보낸다 */
  page: number
  size: number
  enabled: boolean
}

// TODO(VIDI-117): 증거 상세 API가 develop에 들어오면 orval 생성 훅으로 바꾼다. key 모양은 생성 코드와 같다.
export function useAccountEvidence(
  candidateId: number,
  { page, size, enabled }: AccountEvidenceOptions,
) {
  const url = `/api/candidates/${candidateId}/evidence/accounts`
  const params = { page: page - 1, size }

  return useQuery<AccountEvidence, ErrorType<ApiError>>({
    queryKey: [url, params],
    queryFn: ({ signal }) => apiMutator({ url, method: 'GET', params, signal }),
    enabled,
    placeholderData: keepPreviousData,
    // 서버가 조회할 때 열람 기록을 남긴다. 다시 열면 새로 조회하고, 보고 있는 동안에는 저절로 다시 조회하지 않는다.
    gcTime: 0,
    staleTime: 0,
    refetchOnReconnect: false,
    // 응답만 끊긴 요청을 다시 보내면 열람 기록이 두 건 남으므로 자동으로 재시도하지 않는다.
    retry: false,
  })
}
