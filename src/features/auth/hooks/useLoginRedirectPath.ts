import { useLocation } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import type { UserRole } from '@/types/auth'

export function getLoginRedirectPath(state: unknown): string {
  const from = typeof state === 'object' && state !== null && 'from' in state ? state.from : null
  if (typeof from !== 'string' || !from.startsWith('/')) return ROUTES.home

  // 브라우저는 //evil.com, /\evil.com을 외부 주소로 해석하므로 실제로 해석한 origin으로 open redirect를 막음
  if (!URL.canParse(from, window.location.origin)) return ROUTES.home
  const url = new URL(from, window.location.origin)
  if (url.origin !== window.location.origin) return ROUTES.home
  if (url.pathname.toLowerCase() === ROUTES.login) return ROUTES.home

  return `${url.pathname}${url.search}${url.hash}`
}

export function useLoginRedirectPath() {
  return getLoginRedirectPath(useLocation().state)
}

export function getRoleDestination(role: UserRole, from: string) {
  const home = role === 'ADMIN' ? ROUTES.admin : ROUTES.investigator
  const path = from.split(/[?#]/)[0]?.toLowerCase()
  return path === home || path?.startsWith(home + '/') ? from : home
}
