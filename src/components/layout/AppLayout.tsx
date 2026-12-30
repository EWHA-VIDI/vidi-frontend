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
      {/* 화면이 남은 높이를 채울 수 있게 세로 flex로 둔다. */}
      <main className="flex min-w-0 flex-1 flex-col px-16 pt-14 pb-16">
        {children ?? <Outlet />}
      </main>
    </div>
  )
}
