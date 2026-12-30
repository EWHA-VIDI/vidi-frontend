import type { ReactNode } from 'react'
import { Outlet } from 'react-router-dom'

import { cn } from '@/lib/cn'

/** 본문 여백. 상세 화면은 피그마에서 목록보다 여백이 좁다. */
const SPACING_CLASS = {
  list: 'px-16 pt-14 pb-16',
  detail: 'px-14 pt-12 pb-10',
} as const

export type AppLayoutSpacing = keyof typeof SPACING_CLASS

type AppLayoutProps = {
  sidebar: ReactNode
  spacing?: AppLayoutSpacing
  children?: ReactNode
}

/** 로그인 후 화면의 뼈대. 왼쪽에 사이드바, 오른쪽에 화면 내용을 둔다. children이 없으면 하위 라우트를 그린다. */
export function AppLayout({ sidebar, spacing = 'list', children }: AppLayoutProps) {
  return (
    <div className="flex min-h-screen bg-surface">
      {sidebar}
      {/* 화면이 남은 높이를 채울 수 있게 세로 flex로 둔다. */}
      <main className={cn('flex min-w-0 flex-1 flex-col', SPACING_CLASS[spacing])}>
        {children ?? <Outlet />}
      </main>
    </div>
  )
}
