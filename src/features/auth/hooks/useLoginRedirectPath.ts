import { useLocation } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'

export function getLoginRedirectPath(state: unknown): string {
  const from = typeof state === 'object' && state !== null && 'from' in state ? state.from : null
  if (typeof from !== 'string' || !from.startsWith('/')) return ROUTES.home

  // 브라우저는 //evil.com, /\evil.com을 외부 주소로 해석하므로 실제로 해석한 origin으로 open redirect를 막음
  const url = new URL(from, window.location.origin)
  if (url.origin !== window.location.origin) return ROUTES.home
  // /.//evil.com은 origin 검사를 통과하지만 경로가 //evil.com으로 정리되어 외부 주소가 됨
  if (url.pathname.startsWith('//')) return ROUTES.home
  if (url.pathname === ROUTES.login) return ROUTES.home

  return `${url.pathname}${url.search}${url.hash}`
}

// TODO(VIDI-88): 로그인 성공 후 이 경로로 navigate 하도록 LoginPage에 연결
export function useLoginRedirectPath() {
  return getLoginRedirectPath(useLocation().state)
}
