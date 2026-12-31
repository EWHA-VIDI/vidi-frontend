import { render, screen } from '@testing-library/react'
import { History, Search } from 'lucide-react'
import { MemoryRouter } from 'react-router-dom'

import { Sidebar, type SidebarItem } from '@/components/layout/Sidebar'

function renderAt(path: string, items: SidebarItem[]) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Sidebar
        sections={[{ items }]}
        userName="서지안"
        userCaption="관리자"
        onLogout={() => undefined}
      />
    </MemoryRouter>,
  )
}

describe('Sidebar', () => {
  it('end인 상위 경로 메뉴는 하위 경로에서 활성화하지 않는다', () => {
    renderAt('/admin/history', [
      { to: '/admin', label: '탐지 후보', icon: Search, end: true },
      { to: '/admin/history', label: '검토 이력', icon: History },
    ])

    expect(screen.getByRole('link', { name: '검토 이력' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: '탐지 후보' })).not.toHaveAttribute('aria-current')
  })

  it('end가 없으면 하위 경로에서도 상위 메뉴가 활성화된다', () => {
    renderAt('/admin/candidates/12', [
      { to: '/admin/candidates', label: '탐지 후보', icon: Search },
    ])

    expect(screen.getByRole('link', { name: '탐지 후보' })).toHaveAttribute('aria-current', 'page')
  })

  it('확인할 항목이 있는 메뉴에만 알림 점을 표시한다', () => {
    renderAt('/admin', [
      { to: '/admin/applications', label: '가입 심사', icon: Search, hasNotice: true },
      { to: '/admin/users', label: '사용자 관리', icon: History },
    ])

    expect(screen.getByRole('link', { name: '가입 심사, 확인할 항목 있음' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '사용자 관리' })).toBeInTheDocument()
  })
})
