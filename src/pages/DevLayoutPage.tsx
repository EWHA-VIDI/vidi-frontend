import { History, LayoutGrid, MessageSquare, Search, UserCheck, Users } from 'lucide-react'

import { AppLayout } from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/layout/PageHeader'
import { Sidebar } from '@/components/layout/Sidebar'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/constants/routes'

export function DevLayoutPage() {
  return (
    <AppLayout
      sidebar={
        <Sidebar
          sections={[
            {
              title: '1차 검토',
              items: [
                { to: ROUTES.devLayout, label: '탐지 후보', icon: Search, count: 24, end: true },
                { to: `${ROUTES.devLayout}/history`, label: '검토 이력', icon: History },
                { to: `${ROUTES.devLayout}/feedback`, label: '피드백', icon: MessageSquare },
              ],
            },
            {
              title: '계정',
              items: [
                {
                  to: `${ROUTES.devLayout}/applications`,
                  label: '가입 심사',
                  icon: UserCheck,
                  count: 6,
                },
                { to: `${ROUTES.devLayout}/members`, label: '사용자 관리', icon: Users },
                { to: ROUTES.devUi, label: '디자인 토큰', icon: LayoutGrid },
              ],
            },
          ]}
          userName="서지안"
          userCaption="관리자"
          onLogout={() => undefined}
        />
      }
    >
      <PageHeader
        title="탐지 후보"
        description="점수가 높은 순서로 정렬했습니다."
        actions={<Button variant="secondary">필터</Button>}
      />
      <p className="text-ink-500">화면 내용이 들어가는 자리입니다.</p>
    </AppLayout>
  )
}
