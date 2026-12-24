import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'

import { routes } from '@/app/router'
import { ROUTES } from '@/constants/routes'
import { useAuthStore } from '@/stores/authStore'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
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
