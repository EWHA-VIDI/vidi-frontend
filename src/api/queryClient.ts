import { QueryClient } from '@tanstack/react-query'

import { ApiRequestError } from '@/lib/apiError'

const MAX_QUERY_RETRY = 1

// 타임아웃·4xx는 재시도하지 않음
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
