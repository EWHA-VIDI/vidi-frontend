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

it('브라우저가 외부 주소로 해석하는 우회 입력도 막는다', () => {
  expect(getLoginRedirectPath({ from: '/\\evil.com' })).toBe('/')
  expect(getLoginRedirectPath({ from: '/\t/evil.com' })).toBe('/')
})

it('해시가 붙은 로그인 화면으로도 보내지 않는다', () => {
  expect(getLoginRedirectPath({ from: '/login#top' })).toBe('/')
})

it('정리된 경로가 //로 시작해 외부 주소가 되는 입력도 막는다', () => {
  expect(getLoginRedirectPath({ from: '/.//evil.com' })).toBe('/')
  expect(getLoginRedirectPath({ from: '/..//evil.com' })).toBe('/')
})
