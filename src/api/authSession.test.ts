import { http, HttpResponse } from 'msw'

import { refreshAccessToken, restoreSession } from '@/api/authSession'
import { useAuthStore } from '@/stores/authStore'
import { server } from '@/test/mocks/server'

const initialState = useAuthStore.getState()

afterEach(() => useAuthStore.setState(initialState, true))

it('refresh에 성공하면 새 access token으로 세션을 저장한다', async () => {
  server.use(
    http.post('*/api/auth/refresh', () =>
      HttpResponse.json({
        success: true,
        data: { accessToken: 'new-token', role: 'INVESTIGATOR' },
      }),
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
  useAuthStore.getState().setSession('old-token', 'ADMIN')
  server.use(http.post('*/api/auth/refresh', () => new HttpResponse(null, { status: 401 })))

  await expect(refreshAccessToken()).resolves.toBeNull()
  expect(useAuthStore.getState()).toMatchObject({ accessToken: null, isInitialized: true })
})

it('refresh 응답에 access token이 없으면 세션을 지우고 null을 돌려준다', async () => {
  useAuthStore.getState().setSession('old-token', 'ADMIN')
  server.use(http.post('*/api/auth/refresh', () => HttpResponse.json({ success: true, data: {} })))

  await expect(refreshAccessToken()).resolves.toBeNull()
  expect(useAuthStore.getState()).toMatchObject({ accessToken: null, role: null })
})

it('동시에 호출해도 refresh 요청은 한 번만 보낸다', async () => {
  let requestCount = 0
  server.use(
    http.post('*/api/auth/refresh', () => {
      requestCount += 1
      return HttpResponse.json({ success: true, data: { accessToken: 'new-token', role: 'ADMIN' } })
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
  useAuthStore.getState().setSession('old-token', 'ADMIN')
  let respond: () => void = () => {}
  const responded = new Promise<void>((resolve) => (respond = resolve))
  server.use(
    http.post('*/api/auth/refresh', async () => {
      await responded
      return HttpResponse.json({ success: true, data: { accessToken: 'new-token', role: 'ADMIN' } })
    }),
  )

  const refreshing = refreshAccessToken()
  useAuthStore.getState().clearSession()
  respond()

  await expect(refreshing).resolves.toBeNull()
  expect(useAuthStore.getState()).toMatchObject({ accessToken: null, role: null })
})

it.each([
  { result: '성공', status: 200 },
  { result: '실패', status: 401 },
])(
  'refresh 응답 전에 다시 로그인하면 refresh가 $result해도 새 세션을 유지한다',
  async ({ status }) => {
    useAuthStore.getState().setSession('old-token', 'ADMIN')
    let respond: () => void = () => {}
    const responded = new Promise<void>((resolve) => (respond = resolve))
    server.use(
      http.post('*/api/auth/refresh', async () => {
        await responded
        return HttpResponse.json(
          { success: true, data: { accessToken: 'new-token', role: 'ADMIN' } },
          { status },
        )
      }),
    )

    const refreshing = refreshAccessToken()
    useAuthStore.getState().clearSession()
    useAuthStore.getState().setSession('other-token', 'INVESTIGATOR')
    respond()

    await expect(refreshing).resolves.toBeNull()
    expect(useAuthStore.getState()).toMatchObject({
      accessToken: 'other-token',
      role: 'INVESTIGATOR',
    })
  },
)
