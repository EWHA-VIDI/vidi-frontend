import { create } from 'zustand'

import type { AuthSessionResponseStatus } from '@/api/generated/model'
import type { UserRole } from '@/types/auth'

// access token은 메모리에만 둠 (localStorage 등에 저장하지 않음)
// refresh token은 BE가 HttpOnly 쿠키로 관리하므로 store에 없음
type AuthState = {
  sessionVersion: number
  renewSession: (accessToken: string, role: UserRole, status: AuthSessionResponseStatus) => void
  accessToken: string | null
  role: UserRole | null
  status: AuthSessionResponseStatus | null
  // 앱 시작 시 세션 복구 시도가 끝났는지 여부. 끝나기 전에는 로그인 여부를 판단하지 않음
  isInitialized: boolean
  setSession: (accessToken: string, role: UserRole, status: AuthSessionResponseStatus) => void
  clearSession: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  sessionVersion: 0,
  accessToken: null,
  role: null,
  status: null,
  isInitialized: false,
  setSession: (accessToken, role, status) =>
    set((state) => ({
      accessToken,
      role,
      status,
      isInitialized: true,
      sessionVersion: state.sessionVersion + 1,
    })),
  renewSession: (accessToken, role, status) =>
    set({ accessToken, role, status, isInitialized: true }),
  clearSession: () =>
    set((state) => ({
      sessionVersion: state.sessionVersion + 1,
      accessToken: null,
      role: null,
      status: null,
      isInitialized: true,
    })),
}))
