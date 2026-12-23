import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import { CanceledError, isAxiosError } from 'axios'

import { AUTH_PATH_PATTERN, refreshAccessToken } from '@/api/authSession'
import { useAuthStore } from '@/stores/authStore'

type RetriableRequestConfig = InternalAxiosRequestConfig & { authRetried?: boolean }

// axios 인스턴스에 인증 인터셉터를 붙임
// apiClient에 연결할 때는 에러 변환 인터셉터보다 먼저 호출해서 axios 원본 에러를 받게 함
export function setupAuthInterceptors(instance: AxiosInstance) {
  instance.interceptors.request.use((config) => {
    const { accessToken } = useAuthStore.getState()
    if (accessToken) config.headers.set('Authorization', `Bearer ${accessToken}`)
    return config
  })

  // 401이면 refresh 후 원래 요청을 한 번만 다시 보냄
  // refresh가 실패하면 refreshAccessToken이 세션을 지우고, ProtectedRoute가 로그인 화면으로 보냄
  // 로그인 실패가 refresh를 부르거나 기존 세션을 지우지 않도록 /auth 경로의 401은 제외함
  instance.interceptors.response.use(undefined, async (error: unknown) => {
    if (!isAxiosError(error) || error.response?.status !== 401 || !error.config) {
      return Promise.reject(error)
    }

    const config: RetriableRequestConfig = error.config
    if (config.url && AUTH_PATH_PATTERN.test(config.url)) return Promise.reject(error)
    if (config.authRetried) return Promise.reject(error)
    config.authRetried = true

    // 이전 토큰으로 보낸 요청의 401이 refresh가 끝난 뒤 늦게 도착하면 refresh 없이 새 토큰으로 다시 보냄
    const { accessToken: currentToken } = useAuthStore.getState()
    const sentAuthorization = config.headers.get('Authorization')
    if (currentToken && sentAuthorization !== `Bearer ${currentToken}`) {
      return instance.request(config)
    }

    // 로그아웃 전에 보낸 요청의 401이 늦게 도착하면 refresh로 세션을 되살리지 않음
    if (!currentToken && sentAuthorization) return Promise.reject(error)

    const accessToken = await refreshAccessToken()
    // refresh를 기다리는 동안 취소된 요청은 401이 아니라 취소 에러로 끝냄
    if (config.signal?.aborted) {
      return Promise.reject(new CanceledError(undefined, undefined, config))
    }
    if (!accessToken) return Promise.reject(error)

    // 다시 보낼 때 요청 인터셉터가 새 access token을 붙임
    return instance.request(config)
  })
}
