import { QueryClient } from '@tanstack/react-query'

import { ApiRequestError } from '@/lib/apiError'

const MAX_QUERY_RETRY = 1

// 조회 실패 중 다시 시도해서 나아질 수 있는 경우만 재시도
// 네트워크 오류(status 없음)와 5xx만 해당하고, 4xx는 다시 보내도 결과가 같으므로 재시도하지 않음
// 타임아웃은 이미 10초를 기다린 뒤라 재시도하면 대기가 20초 넘게 늘고 느린 서버에 부하만 더하므로 제외
export function shouldRetryQuery(failureCount: number, error: unknown) {
  if (failureCount >= MAX_QUERY_RETRY) return false
  if (!(error instanceof ApiRequestError)) return false
  if (error.isTimeout) return false
  return error.status === undefined || error.status >= 500
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: shouldRetryQuery,
      refetchOnWindowFocus: false,
    },
    mutations: {
      // 생성·수정 요청은 두 번 처리될 수 있어 재시도하지 않음
      retry: false,
    },
  },
})
