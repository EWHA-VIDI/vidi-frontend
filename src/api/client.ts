import axios from 'axios'

import { setupAuthInterceptors } from '@/api/authInterceptors'
import { toApiRequestError } from '@/api/requestError'
export { toApiRequestError } from '@/api/requestError'

const DEFAULT_TIMEOUT_MS = 10_000

export const apiClient = axios.create({
  timeout: DEFAULT_TIMEOUT_MS,
  headers: {
    Accept: 'application/json',
  },
})

// TODO: 응답 인터셉터에 네트워크 오류·5xx 전역 토스트 연결

// 401 처리는 axios 원본 에러가 필요하므로 에러 변환보다 먼저 연결함
setupAuthInterceptors(apiClient)

apiClient.interceptors.response.use(undefined, async (error: unknown) => {
  if (
    axios.isAxiosError(error) &&
    error.response?.data instanceof Blob &&
    error.response.data.type.includes('json')
  ) {
    try {
      error.response.data = JSON.parse(await error.response.data.text())
    } catch {
      /* 정상 오류 변환으로 처리한다. */
    }
  }
  return Promise.reject(axios.isCancel(error) ? error : toApiRequestError(error))
})
