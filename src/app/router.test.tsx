import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'

import { routes } from '@/app/router'
import { ROUTES } from '@/constants/routes'
import { useAuthStore } from '@/stores/authStore'
import { createQueryWrapper, createTestQueryClient } from '@/test/queryClient'

function renderAt(path: string, queryClient = createTestQueryClient()) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />, { wrapper: createQueryWrapper(queryClient) })
  return router
}

beforeEach(() => useAuthStore.getState().clearSession())
afterEach(() => useAuthStore.getState().clearSession())

it.each([ROUTES.admin, ROUTES.investigator])(
  '비로그인 상태로 %s에 접근하면 로그인 화면으로 이동한다',
  async (path) => {
    const router = renderAt(path)

    expect(await screen.findByRole('heading', { name: '로그인' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(ROUTES.login)
    expect(router.state.location.state).toEqual({ from: path })
  },
)

it('관리자로 /admin에 들어오면 탐지 후보로 이동하고 관리자 메뉴만 보인다', async () => {
  useAuthStore.getState().setSession('token', 'ADMIN')
  const router = renderAt(ROUTES.admin)

  expect(await screen.findByRole('heading', { name: '탐지 후보' })).toBeInTheDocument()
  expect(router.state.location.pathname).toBe(ROUTES.adminCandidates)
  for (const label of [
    '탐지 후보',
    '검토 이력',
    '피드백',
    '가입 심사',
    '사용자 관리',
    '열람 기록',
  ]) {
    expect(screen.getByRole('link', { name: label })).toBeInTheDocument()
  }
  expect(screen.queryByRole('link', { name: '내 계정' })).not.toBeInTheDocument()
})

it('조사관으로 /investigator에 들어오면 조사 후보로 이동하고 조사관 메뉴만 보인다', async () => {
  useAuthStore.getState().setSession('token', 'INVESTIGATOR')
  const router = renderAt(ROUTES.investigator)

  expect(await screen.findByRole('heading', { name: '조사 후보' })).toBeInTheDocument()
  expect(router.state.location.pathname).toBe(ROUTES.investigatorCandidates)
  expect(screen.getByRole('link', { name: '내 계정' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: '검토 이력' })).not.toBeInTheDocument()
})

it('사이드바에서 로그아웃하면 세션을 비우고 로그인 화면으로 이동한다', async () => {
  useAuthStore.getState().setSession('token', 'ADMIN')
  const queryClient = createTestQueryClient()
  queryClient.setQueryData(['previous-account'], 'data')
  const router = renderAt(ROUTES.adminReviews, queryClient)

  fireEvent.click(await screen.findByRole('button', { name: '로그아웃' }))

  expect(await screen.findByRole('heading', { name: '로그인' })).toBeInTheDocument()
  expect(router.state.location.pathname).toBe(ROUTES.login)
  expect(router.state.location.state).toBeNull()
  expect(useAuthStore.getState().accessToken).toBeNull()
  expect(queryClient.getQueryCache().getAll()).toHaveLength(0)
})
