import { http, HttpResponse } from 'msw'

import { login, logout, refreshAccessToken, restoreSession } from '@/api/authSession'
import { useAuthStore } from '@/stores/authStore'
import { server } from '@/test/mocks/server'

const initialState = useAuthStore.getState()

afterEach(() => useAuthStore.setState(initialState, true))

it('refresh에 성공하면 새 access token으로 세션을 저장한다', async () => {
  server.use(
    http.post('*/api/auth/refresh', () =>
      HttpResponse.json({ status: 'ACTIVE', accessToken: 'new-token', role: 'INVESTIGATOR' }),
    ),
  )

  await expect(refreshAccessToken()).resolves.toBe('new-token')
  expect(useAuthStore.getState()).toMatchObject({
    accessToken: 'new-token',
    role: 'INVESTIGATOR',
    isInitialized: true,
  })
})

it('refresh에 실패하면 세션을 지우고 null을 돌려준다', async () => {
  useAuthStore.getState().setSession('old-token', 'ADMIN', 'ACTIVE')
  server.use(http.post('*/api/auth/refresh', () => new HttpResponse(null, { status: 401 })))

  await expect(refreshAccessToken()).resolves.toBeNull()
  expect(useAuthStore.getState()).toMatchObject({ accessToken: null, isInitialized: true })
})

it('동시에 호출해도 refresh 요청은 한 번만 보낸다', async () => {
  let requestCount = 0
  server.use(
    http.post('*/api/auth/refresh', () => {
      requestCount += 1
      return HttpResponse.json({ status: 'ACTIVE', accessToken: 'new-token', role: 'ADMIN' })
    }),
  )

  const tokens = await Promise.all([refreshAccessToken(), refreshAccessToken()])

  expect(tokens).toEqual(['new-token', 'new-token'])
  expect(requestCount).toBe(1)
})

it('세션 복구가 실패해도 복구 완료 상태가 된다', async () => {
  server.use(http.post('*/api/auth/refresh', () => new HttpResponse(null, { status: 401 })))

  await restoreSession()

  expect(useAuthStore.getState()).toMatchObject({ accessToken: null, isInitialized: true })
})

it('refresh 응답 전에 로그아웃하면 늦게 온 응답으로 세션을 되살리지 않는다', async () => {
  useAuthStore.getState().setSession('old-token', 'ADMIN', 'ACTIVE')
  let respond: () => void = () => {}
  const responded = new Promise<void>((resolve) => (respond = resolve))
  server.use(
    http.post('*/api/auth/refresh', async () => {
      await responded
      return HttpResponse.json({ status: 'ACTIVE', accessToken: 'new-token', role: 'ADMIN' })
    }),
  )

  const refreshing = refreshAccessToken()
  useAuthStore.getState().clearSession()
  respond()

  await expect(refreshing).resolves.toBeNull()
  expect(useAuthStore.getState()).toMatchObject({ accessToken: null, role: null })
})

it('로그아웃 응답을 받은 뒤 다음 로그인을 보낸다', async () => {
  const order: string[] = []
  server.use(
    http.post('*/api/auth/logout', async () => {
      await new Promise((resolve) => setTimeout(resolve, 20))
      order.push('logout')
      return new HttpResponse(null, { status: 204 })
    }),
    http.post('*/api/auth/login', () => {
      order.push('login')
      return HttpResponse.json({ accessToken: 'next', role: 'ADMIN', status: 'ACTIVE' })
    }),
  )
  await Promise.all([logout(), login({ email: 'demo@example.org', password: 'sample' })])
  expect(order).toEqual(['logout', 'login'])
  expect(useAuthStore.getState().accessToken).toBe('next')
})
it('refresh 응답에 access token이 없으면 세션을 지우고 null을 돌려준다', async () => {
  useAuthStore.getState().setSession('old-token', 'ADMIN', 'ACTIVE')
  server.use(http.post('*/api/auth/refresh', () => HttpResponse.json({})))

  await expect(refreshAccessToken()).resolves.toBeNull()
  expect(useAuthStore.getState()).toMatchObject({ accessToken: null, role: null })
})

it('로그아웃은 요청한 로그인을 지정하고 응답 전에 바뀐 로컬 세션을 유지한다', async () => {
  const subject = 'first-login'
  const token = `header.${btoa(JSON.stringify({ sub: subject }))}.signature`
  useAuthStore.getState().setSession(token, 'ADMIN', 'ACTIVE')
  let target: string | null = null
  server.use(
    http.post('*/api/auth/logout', ({ request }) => {
      target = request.headers.get('X-VIDI-Login')
      useAuthStore.getState().setSession('replacement', 'INVESTIGATOR', 'ACTIVE')
      return new HttpResponse(null, { status: 204 })
    }),
  )
  await logout()
  expect(target).toBe(subject)
  expect(useAuthStore.getState().accessToken).toBe('replacement')
})

it('진행 중인 갱신이 실패해도 서버에 로그아웃을 보내고 실패하면 재시도한다', async () => {
  useAuthStore.getState().setSession('old-token', 'ADMIN', 'ACTIVE')
  let release = () => {}
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  let attempts = 0
  server.use(
    http.post('*/api/auth/refresh', async () => {
      await gate
      return new HttpResponse(null, { status: 503 })
    }),
    http.post(
      '*/api/auth/logout',
      () => new HttpResponse(null, { status: ++attempts === 1 ? 503 : 204 }),
    ),
  )
  const refresh = refreshAccessToken()
  const first = logout()
  release()
  await expect(refresh).resolves.toBeNull()
  await expect(first).rejects.toThrow()
  expect(useAuthStore.getState().accessToken).toBe('old-token')
  await logout()
  expect(attempts).toBe(2)
  expect(useAuthStore.getState().accessToken).toBeNull()
})

it('진행 중인 refresh 응답 뒤에 로그인 요청을 보내 쿠키 교체 순서를 지킨다', async () => {
  const order: string[] = []
  let release!: () => void
  const waiting = new Promise<void>((resolve) => {
    release = resolve
  })
  let entered!: () => void
  const refreshStarted = new Promise<void>((resolve) => {
    entered = resolve
  })
  server.use(
    http.post('*/api/auth/refresh', async () => {
      entered()
      await waiting
      order.push('refresh')
      return HttpResponse.json({ accessToken: 'old', role: 'ADMIN', status: 'ACTIVE' })
    }),
    http.post('*/api/auth/login', () => {
      order.push('login')
      return HttpResponse.json({ accessToken: 'new', role: 'ADMIN', status: 'ACTIVE' })
    }),
  )
  const refreshing = refreshAccessToken()
  await refreshStarted
  const signingIn = login({ email: 'demo@example.org', password: 'sample' })
  await new Promise((resolve) => setTimeout(resolve, 50))
  expect(order).toEqual([])
  release()
  await Promise.all([refreshing, signingIn])
  expect(order).toEqual(['refresh', 'login'])
  expect(useAuthStore.getState().accessToken).toBe('new')
})

it('로그인 중 로그아웃하면 로그인 응답 뒤에 서버 세션을 종료한다', async () => {
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  const order: string[] = []
  server.use(
    http.post('*/api/auth/login', async () => {
      await gate
      order.push('login')
      return HttpResponse.json({ accessToken: 'new', role: 'ADMIN', status: 'ACTIVE' })
    }),
    http.post('*/api/auth/logout', () => {
      order.push('logout')
      return new HttpResponse(null, { status: 204 })
    }),
  )
  const signingIn = login({ email: 'demo@example.org', password: 'sample' })
  const signingOut = logout()
  release()
  await Promise.all([signingIn, signingOut])
  expect(order).toEqual(['login', 'logout'])
  expect(useAuthStore.getState().accessToken).toBeNull()
})
