import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import { useAuthStore } from '@/stores/authStore'
import type { UserRole } from '@/types/auth'

type ProtectedRouteProps = {
  allowedRoles: UserRole[]
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const location = useLocation()
  const accessToken = useAuthStore((state) => state.accessToken)
  const role = useAuthStore((state) => state.role)
  const isInitialized = useAuthStore((state) => state.isInitialized)

  const sessionVersion = useAuthStore((s) => s.sessionVersion)
  const status = useAuthStore((s) => s.status)
  // TODO(VIDI-35): 공통 로딩 컴포넌트가 생기면 null 대신 로딩 표시로 교체
  if (!isInitialized) return null

  if (!accessToken || !role) {
    return (
      <Navigate
        to={ROUTES.login}
        replace
        state={{ from: `${location.pathname}${location.search}${location.hash}` }}
      />
    )
  }

  if (status !== 'ACTIVE') return <Navigate to={ROUTES.accountStatus} replace />
  if (!allowedRoles.includes(role)) {
    return <Navigate to={ROUTES.home} replace />
  }

  return <Outlet key={sessionVersion} />
}
