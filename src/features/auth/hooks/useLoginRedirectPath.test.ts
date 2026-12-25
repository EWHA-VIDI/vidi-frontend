import {
  getLoginRedirectPath,
  getRoleDestination,
} from '@/features/auth/hooks/useLoginRedirectPath'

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

it('권한에 맞는 경로만 쿼리와 해시를 보존한다', () => {
  expect(getRoleDestination('ADMIN', '/admin?tab=all#top')).toBe('/admin?tab=all#top')
  expect(getRoleDestination('INVESTIGATOR', '/admin/users')).toBe('/investigator')
  expect(getRoleDestination('ADMIN', '/admin-other')).toBe('/admin')
  expect(getLoginRedirectPath({ from: '//[' })).toBe('/')
})
it('대소문자가 달라도 원래 경로를 보존한다', () => {
  expect(getRoleDestination('ADMIN', '/ADMIN?tab=A#B')).toBe('/ADMIN?tab=A#B')
})
