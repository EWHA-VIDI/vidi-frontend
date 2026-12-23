import axios from 'axios'
import { http, HttpResponse } from 'msw'

import { setupAuthInterceptors } from '@/api/authInterceptors'
import { apiClient } from '@/api/client'
import { ApiRequestError } from '@/lib/apiError'
import { useAuthStore } from '@/stores/authStore'
import { server } from '@/test/mocks/server'

const initialState = useAuthStore.getState()

function createClient() {
  const instance = axios.create({ baseURL: '/api' })
  setupAuthInterceptors(instance)
  return instance
}

function echoAuthorization() {
  server.use(
    http.get('*/api/me', ({ request }) =>
      HttpResponse.json({ authorization: request.headers.get('Authorization') }),
    ),
  )
}

afterEach(() => useAuthStore.setState(initialState, true))

it('access token이 있으면 Authorization 헤더에 붙인다', async () => {
  useAuthStore.getState().setSession('access-token', 'ADMIN')
  echoAuthorization()

  const { data } = await createClient().get('/me')

  expect(data).toEqual({ authorization: 'Bearer access-token' })
})

it('access token이 없으면 Authorization 헤더를 붙이지 않는다', async () => {
  echoAuthorization()

  const { data } = await createClient().get('/me')

  expect(data).toEqual({ authorization: null })
})

// 새 토큰이 붙은 요청만 성공시키는 API
function protectedApi() {
  server.use(
    http.get('*/api/me', ({ request }) =>
      request.headers.get('Authorization') === 'Bearer new-token'
        ? HttpResponse.json({ ok: true })
        : new HttpResponse(null, { status: 401 }),
    ),
  )
}

function refreshApi(response: () => Response) {
  const counter = { count: 0 }
  server.use(
    http.post('*/api/auth/refresh', () => {
      counter.count += 1
      return response()
    }),
  )
  return counter
}

it('401이면 refresh 후 원래 요청을 다시 보낸다', async () => {
  useAuthStore.getState().setSession('expired-token', 'ADMIN')
  protectedApi()
  refreshApi(() =>
    HttpResponse.json({ success: true, data: { accessToken: 'new-token', role: 'ADMIN' } }),
  )

  const { data } = await createClient().get('/me')

  expect(data).toEqual({ ok: true })
  expect(useAuthStore.getState().accessToken).toBe('new-token')
})

it('동시에 401을 받아도 refresh는 한 번만 보내고 모두 다시 보낸다', async () => {
  useAuthStore.getState().setSession('expired-token', 'ADMIN')
  protectedApi()
  const refresh = refreshApi(() =>
    HttpResponse.json({ success: true, data: { accessToken: 'new-token', role: 'ADMIN' } }),
  )
  const client = createClient()

  const results = await Promise.all([client.get('/me'), client.get('/me'), client.get('/me')])

  expect(results.map(({ data }) => data)).toEqual([{ ok: true }, { ok: true }, { ok: true }])
  expect(refresh.count).toBe(1)
})

it('refresh가 실패하면 401 에러를 그대로 던지고 세션을 지운다', async () => {
  useAuthStore.getState().setSession('expired-token', 'ADMIN')
  protectedApi()
  refreshApi(() => new HttpResponse(null, { status: 401 }))

  await expect(createClient().get('/me')).rejects.toMatchObject({ response: { status: 401 } })
  expect(useAuthStore.getState()).toMatchObject({ accessToken: null, role: null })
})

it('다시 보낸 요청도 401이면 refresh를 반복하지 않는다', async () => {
  useAuthStore.getState().setSession('expired-token', 'ADMIN')
  server.use(http.get('*/api/me', () => new HttpResponse(null, { status: 401 })))
  const refresh = refreshApi(() =>
    HttpResponse.json({ success: true, data: { accessToken: 'new-token', role: 'ADMIN' } }),
  )

  await expect(createClient().get('/me')).rejects.toMatchObject({ response: { status: 401 } })
  expect(refresh.count).toBe(1)
})

it('로그인 등 /auth 경로의 401은 refresh를 보내지 않고 세션도 지우지 않는다', async () => {
  useAuthStore.getState().setSession('access-token', 'ADMIN')
  server.use(http.post('*/api/auth/login', () => new HttpResponse(null, { status: 401 })))
  const refresh = refreshApi(() =>
    HttpResponse.json({ success: true, data: { accessToken: 'new-token', role: 'ADMIN' } }),
  )

  await expect(createClient().post('/auth/login')).rejects.toMatchObject({
    response: { status: 401 },
  })
  expect(refresh.count).toBe(0)
  expect(useAuthStore.getState()).toMatchObject({ accessToken: 'access-token', role: 'ADMIN' })
})

it('refresh가 끝난 뒤 늦게 도착한 401은 refresh 없이 새 토큰으로 다시 보낸다', async () => {
  useAuthStore.getState().setSession('expired-token', 'ADMIN')
  protectedApi()
  let releaseSlow: () => void = () => {}
  const slowReleased = new Promise<void>((resolve) => (releaseSlow = resolve))
  server.use(
    http.get('*/api/slow', async ({ request }) => {
      if (request.headers.get('Authorization') === 'Bearer new-token') {
        return HttpResponse.json({ ok: true })
      }
      await slowReleased
      return new HttpResponse(null, { status: 401 })
    }),
  )
  const refresh = refreshApi(() =>
    HttpResponse.json({ success: true, data: { accessToken: 'new-token', role: 'ADMIN' } }),
  )
  const client = createClient()

  const slow = client.get('/slow')
  await expect(client.get('/me')).resolves.toMatchObject({ data: { ok: true } })
  releaseSlow()

  await expect(slow).resolves.toMatchObject({ data: { ok: true } })
  expect(refresh.count).toBe(1)
})

it('/api가 붙은 인증 경로의 401도 refresh를 보내지 않는다', async () => {
  useAuthStore.getState().setSession('access-token', 'ADMIN')
  server.use(http.post('*/api/auth/login', () => new HttpResponse(null, { status: 401 })))
  const refresh = refreshApi(() =>
    HttpResponse.json({ success: true, data: { accessToken: 'new-token', role: 'ADMIN' } }),
  )

  await expect(createClient().post('/api/auth/login', null, { baseURL: '' })).rejects.toMatchObject(
    { response: { status: 401 } },
  )
  expect(refresh.count).toBe(0)
})

it('apiClient는 401을 에러로 변환하기 전에 refresh 후 다시 보낸다', async () => {
  useAuthStore.getState().setSession('expired-token', 'ADMIN')
  protectedApi()
  const refresh = refreshApi(() =>
    HttpResponse.json({ success: true, data: { accessToken: 'new-token', role: 'ADMIN' } }),
  )

  const { data } = await apiClient.get('/me', { baseURL: '/api' })

  expect(data).toEqual({ ok: true })
  expect(refresh.count).toBe(1)
})

it('apiClient는 refresh가 실패한 401을 ApiRequestError로 바꾼다', async () => {
  useAuthStore.getState().setSession('expired-token', 'ADMIN')
  protectedApi()
  refreshApi(() => new HttpResponse(null, { status: 401 }))

  const error: unknown = await apiClient.get('/me', { baseURL: '/api' }).catch((e: unknown) => e)

  expect(error).toBeInstanceOf(ApiRequestError)
  expect(error).toMatchObject({ status: 401 })
})

it('로그아웃 후 늦게 도착한 401은 refresh를 보내지 않고 세션을 되살리지 않는다', async () => {
  useAuthStore.getState().setSession('old-token', 'ADMIN')
  server.use(
    http.get('*/api/me', () => {
      // 서버가 응답하기 전에 로그아웃한 상황
      useAuthStore.getState().clearSession()
      return new HttpResponse(null, { status: 401 })
    }),
  )
  const refresh = refreshApi(() =>
    HttpResponse.json({ success: true, data: { accessToken: 'new-token', role: 'ADMIN' } }),
  )

  await expect(createClient().get('/me')).rejects.toMatchObject({ response: { status: 401 } })
  expect(refresh.count).toBe(0)
  expect(useAuthStore.getState()).toMatchObject({ accessToken: null, role: null })
})

it('토큰 없이 보낸 요청의 401은 refresh 후 다시 보낸다', async () => {
  protectedApi()
  const refresh = refreshApi(() =>
    HttpResponse.json({ success: true, data: { accessToken: 'new-token', role: 'ADMIN' } }),
  )

  const { data } = await createClient().get('/me')

  expect(data).toEqual({ ok: true })
  expect(refresh.count).toBe(1)
})

it('refresh를 기다리는 동안 취소한 요청은 취소 에러로 끝난다', async () => {
  useAuthStore.getState().setSession('expired-token', 'ADMIN')
  protectedApi()
  const controller = new AbortController()
  refreshApi(() => {
    controller.abort()
    return new HttpResponse(null, { status: 401 })
  })

  const error: unknown = await apiClient
    .get('/me', { baseURL: '/api', signal: controller.signal })
    .catch((e: unknown) => e)

  expect(axios.isCancel(error)).toBe(true)
})
