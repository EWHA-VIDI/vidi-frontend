import axios from 'axios'
import { z } from 'zod'

import {
  type AuthSessionResponse,
  AuthSessionResponseRole,
  AuthSessionResponseStatus,
  type LoginRequest,
} from '@/api/generated/model'
import { queryClient } from '@/api/queryClient'
import { toApiRequestError } from '@/api/requestError'
import { ApiRequestError } from '@/lib/apiError'
import { useAuthStore } from '@/stores/authStore'

export const AUTH_PATH_PREFIX = '/api/auth/'
export const REFRESH_PATH = `${AUTH_PATH_PREFIX}refresh`

// refresh 요청은 apiClient의 인터셉터(토큰 첨부, 401 처리)를 거치지 않도록 따로 보냄
// refresh token은 HttpOnly 쿠키라 브라우저가 자동으로 붙임 (FE와 API가 같은 도메인)
const authClient = axios.create({
  timeout: 10_000,
})

authClient.interceptors.response.use(undefined, (error: unknown) =>
  Promise.reject(toApiRequestError(error)),
)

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
  if (logoutPromise) return Promise.resolve(null)
  refreshPromise ??= requestRefresh().finally(() => {
    refreshPromise = null
  })
  return refreshPromise
}

// BE는 로그인마다 sub를 새로 발급한다. 권한 판단이 아닌 재시도 전 세션 비교에만 사용한다.
function sessionSubject(token: string) {
  const payload = token.split('.')[1]
  if (!payload) return null
  try {
    const data: unknown = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
    return z.object({ sub: z.string().trim().min(1) }).safeParse(data).data?.sub ?? null
  } catch {
    return null
  }
}

async function requestRefresh() {
  // 요청 중 로그인 또는 로그아웃한 경우 이전 세션의 응답을 무시한다.
  const session = useAuthStore.getState()
  try {
    const { accessToken, role, status } = await requestSession(REFRESH_PATH)
    if (useAuthStore.getState() !== session) return null
    if (session.accessToken) {
      const previous = sessionSubject(session.accessToken)
      // 다른 탭에서 로그인했거나 같은 세션인지 확인할 수 없으면 이전 요청을 재전송하지 않는다.
      if (!previous || previous !== sessionSubject(accessToken)) {
        queryClient.clear()
        session.setSession(accessToken, role, status)
        return null
      }
    }
    if (session.status !== status || session.role !== role) queryClient.clear()
    session.renewSession(accessToken, role, status)
    return accessToken
  } catch {
    if (useAuthStore.getState() === session && !logoutPromise) clearSession()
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

let loginPromise: Promise<AuthSessionResponse> | null = null

export function login(body: LoginRequest) {
  const preceding = logoutPromise ?? loginPromise
  const pending = requestLogin(body, preceding).finally(() => {
    if (loginPromise === pending) loginPromise = null
  })
  loginPromise = pending
  return pending
}

async function requestLogin(body: LoginRequest, preceding: Promise<unknown> | null) {
  await preceding?.catch(() => undefined)
  // 이전 refresh의 Set-Cookie 처리가 끝난 뒤 새 로그인 쿠키를 발급받는다.
  await refreshPromise
  const session = await requestSession('/api/auth/login', body)
  queryClient.clear()
  useAuthStore.getState().setSession(session.accessToken, session.role, session.status)
  return session
}

let logoutPromise: Promise<void> | null = null

export function logout() {
  logoutPromise ??= requestLogout().finally(() => {
    logoutPromise = null
  })
  return logoutPromise
}

async function requestLogout() {
  const signingIn = loginPromise
  await signingIn?.catch(() => undefined)
  const { accessToken, sessionVersion } = useAuthStore.getState()
  const target = accessToken && sessionSubject(accessToken)
  await refreshPromise
  if (
    useAuthStore.getState().sessionVersion !== sessionVersion &&
    useAuthStore.getState().accessToken
  ) {
    const message =
      '다른 로그인으로 세션이 바뀌었습니다. 현재 계정에서 로그아웃을 다시 눌러 주세요.'
    throw new ApiRequestError(message, {
      status: 409,
      data: { code: 'CONFLICT', message, errors: [], traceId: null },
    })
  }
  await authClient.post('/api/auth/logout', undefined, {
    headers: target ? { 'X-VIDI-Login': target } : undefined,
  })
  if (useAuthStore.getState().sessionVersion === sessionVersion) clearSession()
}
