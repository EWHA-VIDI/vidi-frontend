import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import { useAuthStore } from '@/stores/authStore'

export function useSignOut() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const clearSession = useAuthStore((state) => state.clearSession)

  // TODO(VIDI-88): 로그아웃 API가 develop에 들어오면 logout()으로 바꾼다. 지금은 서버 refresh 쿠키가
  // 남아 있어서 새로고침하면 세션이 복구된다.
  return async () => {
    // 세션을 먼저 비우면 ProtectedRoute가 현재 경로를 from에 담아 로그인 화면으로 보낸다.
    await navigate(ROUTES.login, { replace: true })
    clearSession()
    queryClient.clear()
  }
}
