import type { ApiError, ApiFieldError } from '@/types/api'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isFieldError(value: unknown): value is ApiFieldError {
  return isRecord(value) && typeof value.field === 'string' && typeof value.reason === 'string'
}

function isApiError(value: unknown): value is ApiError {
  return (
    isRecord(value) &&
    typeof value.code === 'string' &&
    typeof value.message === 'string' &&
    (value.errors === undefined ||
      (Array.isArray(value.errors) && value.errors.every(isFieldError))) &&
    (value.traceId === null || typeof value.traceId === 'string')
  )
}

// apiClient가 실패한 요청을 이 형식으로 바꿈
// 서버가 ErrorResponse를 보낸 경우에만 data가 있음
// 네트워크 오류 및 타임아웃에는 status와 data가 없고, 둘은 isNetworkError와 isTimeout으로 구분함
export class ApiRequestError extends Error {
  readonly status?: number
  readonly data?: ApiError
  readonly isNetworkError: boolean
  readonly isTimeout: boolean

  constructor(
    message: string,
    options: {
      status?: number
      data?: ApiError
      isNetworkError?: boolean
      isTimeout?: boolean
      cause?: unknown
    },
  ) {
    super(message, { cause: options.cause })
    this.name = 'ApiRequestError'
    this.status = options.status
    this.data = options.data
    this.isNetworkError = options.isNetworkError ?? false
    this.isTimeout = options.isTimeout ?? false
  }
}

export function getApiError(error: unknown): ApiError | undefined {
  if (isApiError(error)) return error
  if (!isRecord(error)) return undefined
  if (isApiError(error.data)) return error.data
  if (isRecord(error.response) && isApiError(error.response.data)) return error.response.data
  return undefined
}
