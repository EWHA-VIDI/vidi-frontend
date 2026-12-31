import type { ReactNode } from 'react'
import { Outlet } from 'react-router-dom'

type AppLayoutProps = {
  sidebar: ReactNode
  children?: ReactNode
}

/** 로그인 후 화면의 뼈대. 왼쪽에 사이드바, 오른쪽에 화면 내용을 둔다. children이 없으면 하위 라우트를 그린다. */
export function AppLayout({ sidebar, children }: AppLayoutProps) {
  return (
    <div className="flex min-h-screen bg-surface">
      {sidebar}
      <main className="min-w-0 flex-1 px-16 pt-14 pb-16">{children ?? <Outlet />}</main>
    </div>
  )
}
