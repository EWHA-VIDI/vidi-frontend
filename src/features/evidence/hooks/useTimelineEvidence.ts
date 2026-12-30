import { useQuery } from '@tanstack/react-query'

import { apiMutator, type ErrorType } from '@/api/mutator'
import type { TimelineEvidence } from '@/features/evidence/types/evidence'
import type { ApiError } from '@/types/api'

// TODO(VIDI-117): 증거 상세 API가 develop에 들어오면 orval 생성 훅으로 바꾼다. key 모양은 생성 코드와 같다.
export function useTimelineEvidence(candidateId: number, { enabled }: { enabled: boolean }) {
  const url = `/api/candidates/${candidateId}/evidence/timeline`

  return useQuery<TimelineEvidence, ErrorType<ApiError>>({
    queryKey: [url],
    queryFn: ({ signal }) => apiMutator({ url, method: 'GET', signal }),
    enabled,
    // 서버가 조회할 때 열람 기록을 남긴다. 다시 열면 새로 조회하고, 보고 있는 동안에는 저절로 다시 조회하지 않는다.
    gcTime: 0,
    staleTime: 0,
    refetchOnReconnect: false,
    // 응답만 끊긴 요청을 다시 보내면 열람 기록이 두 건 남으므로 자동으로 재시도하지 않는다.
    retry: false,
  })
}
