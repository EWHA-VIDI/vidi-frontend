import { getLoginRedirectPath } from '@/features/auth/hooks/useLoginRedirectPath'

it('로그인 전에 접근하던 경로로 돌려보낸다', () => {
  expect(getLoginRedirectPath({ from: '/admin?tab=pending#latest' })).toBe(
    '/admin?tab=pending#latest',
  )
})

it('돌아갈 경로가 없으면 홈으로 보낸다', () => {
  expect(getLoginRedirectPath(null)).toBe('/')
  expect(getLoginRedirectPath({})).toBe('/')
  expect(getLoginRedirectPath({ from: 123 })).toBe('/')
})

it('외부 주소나 로그인 화면으로는 보내지 않는다', () => {
  expect(getLoginRedirectPath({ from: '//evil.com' })).toBe('/')
  expect(getLoginRedirectPath({ from: 'https://evil.com' })).toBe('/')
  expect(getLoginRedirectPath({ from: '/login' })).toBe('/')
  expect(getLoginRedirectPath({ from: '/login?next=/admin' })).toBe('/')
})
