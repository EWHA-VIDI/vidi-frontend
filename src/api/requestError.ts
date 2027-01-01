import { AxiosError } from 'axios'

import { ApiRequestError, getApiError } from '@/lib/apiError'

const NETWORK_ERROR_MESSAGE = '서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.'
const TIMEOUT_ERROR_MESSAGE = '서버 응답이 늦어지고 있습니다. 잠시 후 다시 시도해 주세요.'
const UNKNOWN_ERROR_MESSAGE = '요청을 처리하지 못했습니다.'

export function toApiRequestError(error: unknown): ApiRequestError {
  if (error instanceof ApiRequestError) return error

  if (!(error instanceof AxiosError)) {
    return new ApiRequestError(UNKNOWN_ERROR_MESSAGE, { cause: error })
  }

  const status = error.response?.status
  const data = getApiError(error)

  if (data) return new ApiRequestError(data.message, { status, data, cause: error })
  if (error.code === AxiosError.ECONNABORTED || error.code === AxiosError.ETIMEDOUT) {
    return new ApiRequestError(TIMEOUT_ERROR_MESSAGE, { isTimeout: true, cause: error })
  }
  if (error.code === AxiosError.ERR_NETWORK) {
    return new ApiRequestError(NETWORK_ERROR_MESSAGE, { isNetworkError: true, cause: error })
  }

  return new ApiRequestError(UNKNOWN_ERROR_MESSAGE, { status, cause: error })
}
