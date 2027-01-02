import { QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { toast } from 'sonner'

import { restoreSession } from '@/api/authSession'
import { queryClient } from '@/api/queryClient'
import { routes } from '@/app/router'
import { useAuthStore } from '@/stores/authStore'
import { server } from '@/test/mocks/server'

function submit() {
  useAuthStore.getState().clearSession()
  const router = createMemoryRouter(routes, { initialEntries: ['/login'] })
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  fireEvent.change(screen.getByLabelText(/이메일/), { target: { value: 'demo@example.org' } })
  fireEvent.change(screen.getByLabelText(/비밀번호/), { target: { value: 'sample' } })
  fireEvent.click(screen.getByRole('button', { name: '로그인' }))
  return router
}

beforeEach(() => {
  server.use(
    http.get('*/api/investigator/candidates', () =>
      HttpResponse.json({
        content: [],
        page: 0,
        size: 11,
        totalElements: 0,
        totalPages: 0,
        hasNext: false,
      }),
    ),
  )
})
afterEach(() => {
  useAuthStore.getState().clearSession()
  queryClient.clear()
})

it('로그인 실패 메시지를 표시하고 갱신하지 않는다', async () => {
  const refresh = vi.fn()
  server.use(
    http.post('*/api/auth/login', () =>
      HttpResponse.json(
        { code: 'UNAUTHORIZED', errors: [], traceId: 'abc', message: '이메일을 확인해 주세요.' },
        { status: 401 },
      ),
    ),
    http.post('*/api/auth/refresh', () => {
      refresh()
      return new HttpResponse(null, { status: 401 })
    }),
  )
  submit()
  expect(await screen.findByRole('alert')).toHaveTextContent('이메일을 확인해 주세요.')
  expect(refresh).not.toHaveBeenCalled()
})

it('로그인 후 메모리를 초기화해도 세션을 복구하고 로그아웃한다', async () => {
  const response = (accessToken: string) =>
    HttpResponse.json({ status: 'ACTIVE', accessToken, role: 'ADMIN' })
  const end = vi.fn()
  server.use(
    http.post('*/api/auth/login', async ({ request }) => {
      expect(await request.json()).toEqual({ email: 'demo@example.org', password: 'sample' })
      return response('first')
    }),
    http.post('*/api/auth/refresh', () => response('second')),
    http.post('*/api/auth/logout', () => {
      end()
      return new HttpResponse(null, { status: 204 })
    }),
  )
  const router = submit()
  await screen.findByRole('button', { name: '로그아웃' })
  expect(useAuthStore.getState().accessToken).toBe('first')
  useAuthStore.setState({ accessToken: null, role: null, isInitialized: false })
  await restoreSession()
  expect(useAuthStore.getState().accessToken).toBe('second')
  fireEvent.click(await screen.findByRole('button', { name: '로그아웃' }))
  await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
  expect(end).toHaveBeenCalledOnce()
  expect(useAuthStore.getState().accessToken).toBeNull()
})

it('조사관 로그인 후 로그아웃이 403이면 세션을 유지하고 재시도할 수 있다', async () => {
  const refresh = vi.fn()
  server.use(
    http.post('*/api/auth/login', () =>
      HttpResponse.json({ status: 'ACTIVE', accessToken: 'token', role: 'INVESTIGATOR' }),
    ),
    http.post('*/api/auth/logout', () =>
      HttpResponse.json(
        { code: 'FORBIDDEN', message: '접근 불가', traceId: 'private', errors: [] },
        { status: 403 },
      ),
    ),
    http.post('*/api/auth/refresh', () => {
      refresh()
      return new HttpResponse(null, { status: 401 })
    }),
  )
  const router = submit()
  const button = await screen.findByRole('button', { name: '로그아웃' })
  fireEvent.click(button)
  expect(await screen.findByRole('alert')).toHaveTextContent('접근 불가')
  expect(screen.queryByText(/문의 번호/)).not.toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/investigator/candidates')
  expect(useAuthStore.getState().accessToken).toBe('token')
  expect(button).toBeEnabled()
  expect(refresh).not.toHaveBeenCalled()
})

it('유효하지 않은 세션 응답으로 보호 화면에 진입하지 않는다', async () => {
  server.use(
    http.post('*/api/auth/login', () =>
      HttpResponse.json({ status: 'ACTIVE', accessToken: '  ', role: 'ADMIN' }),
    ),
  )
  const router = submit()
  expect(await screen.findByRole('alert')).toHaveTextContent('로그인할 수 없습니다')
  expect(router.state.location.pathname).toBe('/login')
  expect(useAuthStore.getState().accessToken).toBeNull()
})

it('400 메시지가 비어도 필드 오류를 표시하고 문의 번호는 숨긴다', async () => {
  server.use(
    http.post('*/api/auth/login', () =>
      HttpResponse.json(
        {
          code: 'INVALID_INPUT',
          message: '',
          errors: [
            { field: 'email', reason: '이메일 오류' },
            { field: 'password', reason: '비밀번호 오류' },
          ],
          traceId: 'abc',
        },
        { status: 400 },
      ),
    ),
  )
  submit()
  expect(await screen.findByText('이메일 오류')).toBeVisible()
  expect(screen.getByText('비밀번호 오류')).toBeVisible()
  expect(screen.queryByText(/문의 번호/)).not.toBeInTheDocument()
})

it.each([
  ['PENDING', '관리자 승인 대기 중'],
  ['REJECTED', '가입 신청 반려'],
  ['SUSPENDED', '계정 이용 정지'],
])('%s 회원에게 상태 안내와 로그아웃만 표시한다', async (status, title) => {
  server.use(
    http.get('*/api/me/status', () =>
      HttpResponse.json({ status, rejectReason: '소속 기관명 확인 불가' }),
    ),
    http.post('*/api/auth/login', () =>
      HttpResponse.json({ accessToken: 'sample', role: 'ADMIN', status }),
    ),
  )
  const router = submit()
  expect(await screen.findByText(title)).toBeVisible()
  if (status === 'REJECTED') {
    expect(await screen.findByText('소속 기관명 확인 불가')).toBeVisible()
    expect(screen.getByRole('link', { name: '다시 신청하기' })).toHaveAttribute('href', '/signup')
  }
  await router.navigate('/admin')
  await waitFor(() => expect(router.state.location.pathname).toBe('/account/status'))
  expect(screen.queryByText('관리자 화면')).not.toBeInTheDocument()
  expect(await screen.findByRole('button', { name: '로그아웃' })).toBeVisible()
})

it.each(['login', 'logout'])('%s 500 메시지가 비어도 문의 번호를 표시한다', async (action) => {
  const notify = vi.spyOn(toast, 'error')
  server.use(
    http.post('*/api/auth/login', () =>
      HttpResponse.json({ accessToken: 'sample', role: 'ADMIN', status: 'ACTIVE' }),
    ),
  )
  server.use(
    http.post('*/api/auth/' + action, () =>
      HttpResponse.json(
        { code: 'INTERNAL_ERROR', message: ' ', errors: [], traceId: 'abc' },
        { status: 500 },
      ),
    ),
  )
  submit()
  if (action === 'logout') fireEvent.click(await screen.findByRole('button', { name: '로그아웃' }))
  await waitFor(() =>
    expect(notify).toHaveBeenCalledWith(expect.any(String), { description: '문의 번호 abc' }),
  )
  notify.mockRestore()
})
