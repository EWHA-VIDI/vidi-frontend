import axios from 'axios'

import type { LoginRequest, SessionResponse } from '@/api/generated/model'
import { queryClient } from '@/api/queryClient'
import { useAuthStore } from '@/stores/authStore'

export const AUTH_PATH_PREFIX = '/auth/'
export const REFRESH_PATH = `${AUTH_PATH_PREFIX}refresh`

// refresh 요청은 apiClient의 인터셉터(토큰 첨부, 401 처리)를 거치지 않도록 따로 보냄
// refresh token은 HttpOnly 쿠키라 브라우저가 자동으로 붙임 (FE와 API가 같은 도메인)
const authClient = axios.create({
  baseURL: '/api',
  timeout: 10_000,
})

let refreshPromise: Promise<string | null> | null = null

// refresh 요청을 보내 새 access token으로 세션을 갱신함. 실패하면 세션을 지우고 null을 돌려줌
// 여러 요청이 동시에 401을 받아도 refresh 요청은 한 번만 보냄
export function refreshAccessToken(): Promise<string | null> {
  refreshPromise ??= requestRefresh().finally(() => {
    refreshPromise = null
  })
  return refreshPromise
}

async function requestRefresh() {
  // refresh 응답을 기다리는 동안 로그아웃되면 늦게 온 응답으로 세션을 되살리지 않음
  let loggedOut = false
  const unsubscribe = useAuthStore.subscribe(() => {
    loggedOut = true
  })

  try {
    const data = await requestSession(REFRESH_PATH)
    unsubscribe()
    if (loggedOut) return null
    useAuthStore.getState().setSession(data.accessToken, data.role)
    return data.accessToken
  } catch {
    unsubscribe()
    if (!loggedOut) useAuthStore.getState().clearSession()
    return null
  }
}

// 앱 시작 시 refresh 쿠키로 세션을 복구함. 성공·실패와 관계없이 끝나면 isInitialized가 true가 됨
export async function restoreSession() {
  await refreshAccessToken()
}

async function requestSession(path: string, body?: LoginRequest) {
  const { data } = await authClient.post<SessionResponse>(path, body)
  if (
    !data.success ||
    !data.data?.accessToken ||
    !['ADMIN', 'INVESTIGATOR'].includes(data.data.role)
  )
    throw new Error('세션 응답을 확인해 주세요.')
  return data.data
}

export async function login(body: LoginRequest) {
  const session = await requestSession('/auth/login', body)
  queryClient.clear()
  useAuthStore.getState().setSession(session.accessToken, session.role)
  return session.role
}

export async function logout() {
  await refreshPromise
  await authClient.post('/auth/logout')
  useAuthStore.getState().clearSession()
  queryClient.clear()
}
