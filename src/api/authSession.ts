import axios from 'axios'
import { z } from 'zod'

import {
  type AuthSessionResponse,
  AuthSessionResponseRole,
  AuthSessionResponseStatus,
  type LoginRequest,
} from '@/api/generated/model'
import { queryClient } from '@/api/queryClient'
import { useAuthStore } from '@/stores/authStore'

export const AUTH_PATH_PREFIX = '/api/auth/'
export const REFRESH_PATH = `${AUTH_PATH_PREFIX}refresh`

// refresh 요청은 apiClient의 인터셉터(토큰 첨부, 401 처리)를 거치지 않도록 따로 보냄
// refresh token은 HttpOnly 쿠키라 브라우저가 자동으로 붙임 (FE와 API가 같은 도메인)
const authClient = axios.create({
  timeout: 10_000,
})

const sessionSchema = z.object({
  accessToken: z.string().trim().min(1),
  role: z.enum(AuthSessionResponseRole),
  status: z.enum(AuthSessionResponseStatus),
})

function clearSession() {
  queryClient.clear()
  useAuthStore.getState().clearSession()
}

let refreshPromise: Promise<string | null> | null = null

// refresh 요청을 보내 새 access token으로 세션을 갱신함. 실패하면 세션을 지우고 null을 돌려줌
// 여러 요청이 동시에 401을 받아도 refresh 요청은 한 번만 보냄
export function refreshAccessToken(): Promise<string | null> {
  if (loggingOut) return Promise.resolve(null)
  refreshPromise ??= requestRefresh().finally(() => {
    refreshPromise = null
  })
  return refreshPromise
}

async function requestRefresh() {
  // 요청 중 로그인 또는 로그아웃한 경우 이전 세션의 응답을 무시한다.
  const session = useAuthStore.getState()
  try {
    const { accessToken, role, status } = await requestSession(REFRESH_PATH)
    if (useAuthStore.getState() !== session) return null
    if (session.status !== status || session.role !== role) queryClient.clear()
    session.renewSession(accessToken, role, status)
    return accessToken
  } catch {
    if (useAuthStore.getState() === session) clearSession()
    return null
  }
}

// 앱 시작 시 refresh 쿠키로 세션을 복구함. 성공·실패와 관계없이 끝나면 isInitialized가 true가 됨
export async function restoreSession() {
  await refreshAccessToken()
}

async function requestSession(path: string, body?: LoginRequest) {
  const { data } = await authClient.post<AuthSessionResponse>(path, body)
  return sessionSchema.parse(data)
}

export async function login(body: LoginRequest) {
  const session = await requestSession('/api/auth/login', body)
  queryClient.clear()
  useAuthStore.getState().setSession(session.accessToken, session.role, session.status)
  return session
}

let loggingOut = false
export async function logout() {
  loggingOut = true
  try {
    await refreshPromise
    await authClient.post('/api/auth/logout')
    clearSession()
  } finally {
    loggingOut = false
  }
}
