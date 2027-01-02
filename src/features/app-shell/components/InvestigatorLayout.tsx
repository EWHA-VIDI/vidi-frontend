import { LayoutGrid, User } from 'lucide-react'

import { AppLayout, type AppLayoutSpacing } from '@/components/layout/AppLayout'
import { Sidebar, type SidebarSection } from '@/components/layout/Sidebar'
import { ROUTES } from '@/constants/routes'
import { useSidebarLogout } from '@/features/app-shell/hooks/useSidebarLogout'

const INVESTIGATOR_SECTIONS: readonly SidebarSection[] = [
  {
    items: [
      { to: ROUTES.investigatorCandidates, label: '조사 후보', icon: LayoutGrid },
      { to: ROUTES.investigatorAccount, label: '내 계정', icon: User },
    ],
  },
]

type InvestigatorLayoutProps = { spacing?: AppLayoutSpacing }

export function InvestigatorLayout({ spacing }: InvestigatorLayoutProps) {
  const { signOut, error, pending } = useSidebarLogout()
  // TODO: 세션 응답에 이름과 소속이 생기면 "한도윤님 / 공정거래위원회"처럼 표시한다.
  return (
    <>
      {error && <p role="alert">{error}</p>}
      <AppLayout
        spacing={spacing}
        sidebar={
          <Sidebar
            sections={INVESTIGATOR_SECTIONS}
            userName="조사관님"
            onLogout={() => void signOut()}
            logoutPending={pending}
          />
        }
      />
    </>
  )
}
