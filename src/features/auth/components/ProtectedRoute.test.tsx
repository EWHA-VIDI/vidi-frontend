import { act, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router-dom'

import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute'
import { useAuthStore } from '@/stores/authStore'

function LoginDestination() {
  const location = useLocation()
  return <p>{JSON.stringify(location.state)}</p>
}

function renderRoute() {
  const router = createMemoryRouter(
    [
      {
        path: '/admin',
        element: <ProtectedRoute allowedRoles={['ADMIN']} />,
        children: [{ index: true, element: <p>관리자 화면</p> }],
      },
      { path: '/login', element: <LoginDestination /> },
      { path: '/', element: <p>홈</p> },
    ],
    { initialEntries: ['/admin?tab=pending#latest'] },
  )
  render(<RouterProvider router={router} />)
}

beforeEach(() => useAuthStore.getState().clearSession())
afterEach(() => useAuthStore.getState().clearSession())

it('로그인 후 돌아갈 쿼리와 해시를 보존한다', async () => {
  renderRoute()
  expect(await screen.findByText('{"from":"/admin?tab=pending#latest"}')).toBeInTheDocument()
})

it('세션 복구가 끝나기 전에는 로그인 화면으로 보내지 않고, 복구되면 화면을 보여준다', async () => {
  useAuthStore.setState({ isInitialized: false })
  renderRoute()

  expect(screen.queryByText(/"from"/)).not.toBeInTheDocument()
  expect(screen.queryByText('관리자 화면')).not.toBeInTheDocument()

  act(() => useAuthStore.getState().setSession('restored-token', 'ADMIN', 'ACTIVE'))

  expect(await screen.findByText('관리자 화면')).toBeInTheDocument()
})

it('허용된 역할은 보호된 화면을 볼 수 있다', () => {
  useAuthStore.getState().setSession('test-token', 'ADMIN', 'ACTIVE')
  renderRoute()
  expect(screen.getByText('관리자 화면')).toBeInTheDocument()
})

it('다른 역할은 홈으로 이동한다', async () => {
  useAuthStore.getState().setSession('test-token', 'INVESTIGATOR', 'ACTIVE')
  renderRoute()
  expect(await screen.findByText('홈')).toBeInTheDocument()
})
