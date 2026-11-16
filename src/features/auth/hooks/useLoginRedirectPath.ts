import { useLocation } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'

export function getLoginRedirectPath(state: unknown): string {
  const from = typeof state === 'object' && state !== null && 'from' in state ? state.from : null

  // 외부 주소(//evil.com)로 보내는 open redirect를 막기 위해 앱 내부 경로만 허용
  if (typeof from !== 'string' || !from.startsWith('/') || from.startsWith('//')) {
    return ROUTES.home
  }
  if (from === ROUTES.login || from.startsWith(`${ROUTES.login}?`)) return ROUTES.home

  return from
}

export function useLoginRedirectPath() {
  return getLoginRedirectPath(useLocation().state)
}
