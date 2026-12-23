import { shouldRetryQuery } from '@/api/queryClient'
import { ApiRequestError } from '@/lib/apiError'

const networkError = new ApiRequestError('연결 실패', { isNetworkError: true })
const serverError = new ApiRequestError('서버 오류', { status: 500 })
const timeoutError = new ApiRequestError('응답 지연', { isTimeout: true })
const unknownError = new ApiRequestError('알 수 없는 오류', {})
const notFoundError = new ApiRequestError('없음', { status: 404 })

it('네트워크 오류와 5xx는 한 번만 다시 시도한다', () => {
  expect(shouldRetryQuery(0, networkError)).toBe(true)
  expect(shouldRetryQuery(0, serverError)).toBe(true)
  expect(shouldRetryQuery(1, serverError)).toBe(false)
})

it('타임아웃, 4xx, 원인을 모르는 오류는 다시 시도하지 않는다', () => {
  expect(shouldRetryQuery(0, timeoutError)).toBe(false)
  expect(shouldRetryQuery(0, notFoundError)).toBe(false)
  expect(shouldRetryQuery(0, unknownError)).toBe(false)
  expect(shouldRetryQuery(0, new Error('render failed'))).toBe(false)
})
