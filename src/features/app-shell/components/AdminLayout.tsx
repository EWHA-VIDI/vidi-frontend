import { Clock, Eye, MessageCircle, Search, UserCheck, Users } from 'lucide-react'

import { AppLayout } from '@/components/layout/AppLayout'
import { Sidebar, type SidebarSection } from '@/components/layout/Sidebar'
import { ROUTES } from '@/constants/routes'
import { usePendingApplications } from '@/features/app-shell/hooks/usePendingApplications'
import { useSidebarLogout } from '@/features/app-shell/hooks/useSidebarLogout'

function getAdminSections(hasPendingApplications: boolean): readonly SidebarSection[] {
  return [
    {
      items: [
        { to: ROUTES.adminCandidates, label: '탐지 후보', icon: Search },
        { to: ROUTES.adminReviews, label: '검토 이력', icon: Clock },
        { to: ROUTES.adminFeedback, label: '피드백', icon: MessageCircle },
        {
          to: ROUTES.adminApplications,
          label: '가입 심사',
          icon: UserCheck,
          hasNotice: hasPendingApplications,
        },
        { to: ROUTES.adminUsers, label: '사용자 관리', icon: Users },
        { to: ROUTES.adminAccessLogs, label: '열람 기록', icon: Eye },
      ],
    },
  ]
}

export function AdminLayout() {
  const { hasPending } = usePendingApplications()

  const { signOut, error, pending } = useSidebarLogout()
  // TODO: 세션 응답에 이름이 생기면 "서지안 관리자님"처럼 이름을 함께 표시한다.
  return (
    <>
      {' '}
      {error && <p role="alert">{error}</p>}
      <AppLayout
        sidebar={
          <Sidebar
            sections={getAdminSections(hasPending)}
            userName="관리자님"
            onLogout={() => void signOut()}
            logoutPending={pending}
          />
        }
      />
    </>
  )
}
