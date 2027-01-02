import type { LucideIcon } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'

import { LogoutIcon } from '@/components/layout/LogoutIcon'
import { ROUTES } from '@/constants/routes'
import { cn } from '@/lib/cn'

export type SidebarItem = {
  to: string
  label: string
  icon: LucideIcon
  count?: number
  /** 확인할 항목이 있으면 메뉴 오른쪽에 점을 표시한다 */
  hasNotice?: boolean
  /** true면 하위 경로에서는 활성화하지 않는다. 다른 메뉴의 상위 경로인 메뉴에 쓴다 */
  end?: boolean
}

export type SidebarSection = {
  title?: string
  items: readonly SidebarItem[]
}

type SidebarProps = {
  sections: readonly SidebarSection[]
  userName: string
  userCaption?: string
  logoutPending?: boolean
  onLogout: () => void
}

export function Sidebar({
  sections,
  userName,
  userCaption,
  onLogout,
  logoutPending = false,
}: SidebarProps) {
  return (
    <aside className="sticky top-0 flex h-screen w-sidebar shrink-0 flex-col bg-canvas px-4 pt-7 pb-6">
      <Link
        to={ROUTES.home}
        className="px-2 text-heading leading-6 font-bold tracking-[0.04em] text-brand focus-visible:outline-2 focus-visible:outline-primary-600"
      >
        VIDI
      </Link>
      <nav aria-label="주 메뉴" className="mt-8 flex flex-1 flex-col gap-6">
        {sections.map((section, index) => (
          <div key={section.title ?? index} className="flex flex-col gap-1">
            {section.title ? (
              <p className="px-3 pb-1 text-caption text-ink-500">{section.title}</p>
            ) : null}
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex h-[39px] items-center gap-2.5 rounded-[10px] px-3 text-body font-medium text-ink-700 transition-colors',
                    'hover:bg-surface focus-visible:outline-2 focus-visible:outline-primary-600',
                    isActive && 'bg-brand font-semibold text-on-primary hover:bg-brand',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon aria-hidden className="size-[18px] shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {item.count !== undefined ? (
                      <span className="text-caption">{item.count}</span>
                    ) : null}
                    {item.hasNotice ? (
                      <span
                        className={cn(
                          'size-1.5 shrink-0 rounded-full',
                          isActive ? 'bg-on-primary' : 'bg-brand',
                        )}
                      >
                        <span className="sr-only">, 확인할 항목 있음</span>
                      </span>
                    ) : null}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="flex items-center gap-2 px-2">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="truncate text-body leading-[19px] font-semibold text-ink-900">{userName}</p>
          {userCaption ? (
            <p className="truncate text-body leading-[19px] text-ink-500">{userCaption}</p>
          ) : null}
        </div>
        <button
          type="button"
          aria-label="로그아웃"
          className="-m-1.5 rounded-sm p-1.5 text-ink-500 hover:bg-surface hover:text-ink-900 focus-visible:outline-2 focus-visible:outline-primary-600"
          onClick={onLogout}
          disabled={logoutPending}
          aria-busy={logoutPending}
        >
          <LogoutIcon className="size-4" />
        </button>
      </div>
    </aside>
  )
}
