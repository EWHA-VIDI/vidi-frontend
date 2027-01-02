import { Navigate } from 'react-router-dom'

import { ScreenShell } from '@/components/layout/ScreenShell'
import { ROUTES } from '@/constants/routes'
import { LogoutButton } from '@/features/auth/components/LogoutButton'
import { getRoleDestination } from '@/features/auth/hooks/useLoginRedirectPath'
import { useAuthStore } from '@/stores/authStore'

const notices = {
  PENDING: ['승인 대기', '관리자가 가입 신청을 검토하고 있습니다.'],
  REJECTED: ['가입 반려', '가입 신청이 반려되었습니다. 자세한 내용은 관리자에게 문의해 주세요.'],
  SUSPENDED: [
    '계정 정지',
    '현재 계정으로 조사 자료에 접근할 수 없습니다. 관리자에게 문의해 주세요.',
  ],
} as const

export function AccountStatusPage() {
  const isInitialized = useAuthStore((state) => state.isInitialized)
  const role = useAuthStore((state) => state.role)
  const status = useAuthStore((state) => state.status)
  const accessToken = useAuthStore((state) => state.accessToken)
  if (!isInitialized) return null
  if (!accessToken || !role || !status) return <Navigate replace to={ROUTES.login} />
  if (status === 'ACTIVE') return <Navigate replace to={getRoleDestination(role, ROUTES.home)} />
  const [title, description] = notices[status]
  return (
    <ScreenShell eyebrow="VIDI" title={title} description={description}>
      <LogoutButton />
    </ScreenShell>
  )
}
