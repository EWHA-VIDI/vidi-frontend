import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import { AdminCandidateListPage } from '@/pages/AdminCandidateListPage'

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: ROUTES.adminCandidates, element: <AdminCandidateListPage /> },
      { path: ROUTES.adminCandidateDetail, element: <p>후보 상세</p> },
    ],
    { initialEntries: [path] },
  )
  render(<RouterProvider router={router} />)
  return router
}

function productNames() {
  return within(screen.getByRole('table'))
    .getAllByRole('link')
    .map((link) => link.textContent)
}

it('검토 대기 후보를 먼저, 그 안에서 점수 높은 순으로 보여 준다', () => {
  renderAt(ROUTES.adminCandidates)

  expect(productNames().slice(0, 4)).toEqual([
    '루미에 앰플 세럼#15',
    '벨벳 무드 립틴트#16',
    '루미에 앰플 세럼#12',
    '데일리핏 커버 쿠션#13',
  ])
})

it('상태 탭을 누르면 해당 상태만 보이고 주소에 탭이 남는다', () => {
  const router = renderAt(ROUTES.adminCandidates)

  fireEvent.click(screen.getByRole('button', { name: '제외' }))

  expect(screen.getByRole('button', { name: '제외' })).toHaveAttribute('aria-pressed', 'true')
  expect(productNames()).toEqual(['아쿠아 톤업 토너#8', '수분 장벽 크림#2'])
  expect(router.state.location.search).toBe('?tab=EXCLUDED&page=1')
})

it('행을 누르면 후보 상세로 이동한다', async () => {
  const router = renderAt(ROUTES.adminCandidates)

  fireEvent.click(screen.getByRole('link', { name: '벨벳 무드 립틴트#16' }))

  expect(await screen.findByText('후보 상세')).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/admin/candidates/16')
})

it('페이지 버튼으로 다음 페이지를 연다', () => {
  renderAt(ROUTES.adminCandidates)

  fireEvent.click(screen.getByRole('button', { name: '다음 페이지' }))

  expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page')
  expect(productNames()).toEqual(['글로우 쿠션 팩트#4', '비타 C 세럼#3', '수분 장벽 크림#2'])
})

it('마지막 페이지보다 큰 page로 들어오면 마지막 페이지로 바꾼다', async () => {
  const router = renderAt(`${ROUTES.adminCandidates}?page=999`)

  expect(await screen.findByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page')
  expect(router.state.location.search).toBe('?page=2')
})

it('page를 보정하기 전 첫 화면에 후보가 없다는 안내를 그리지 않는다', () => {
  // effect가 실행되지 않는 서버 렌더링으로 보정 직전 화면을 확인한다.
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={[`${ROUTES.adminCandidates}?page=999`]}>
      <AdminCandidateListPage />
    </MemoryRouter>,
  )

  expect(html).toContain('탐지 후보')
  expect(html).not.toContain('새로고침')
})

it('page를 보정한 뒤 뒤로 가면 이전 화면으로 돌아간다', async () => {
  const router = renderAt('/admin/candidates/16')
  await act(() => router.navigate(`${ROUTES.adminCandidates}?page=999`))
  expect(router.state.location.search).toBe('?page=2')

  await act(() => router.navigate(-1))

  expect(await screen.findByText('후보 상세')).toBeInTheDocument()
})

it('페이지 버튼으로 이동한 뒤 뒤로 가면 이전 페이지로 돌아간다', async () => {
  const router = renderAt(ROUTES.adminCandidates)
  fireEvent.click(screen.getByRole('button', { name: '2' }))
  expect(router.state.location.search).toBe('?page=2')

  await act(() => router.navigate(-1))

  expect(screen.getByRole('button', { name: '1' })).toHaveAttribute('aria-current', 'page')
})

it.each(['제외', '1'])(
  '이미 선택된 %s 버튼을 다시 눌러도 방문 기록이 쌓이지 않는다',
  async (name) => {
    const router = renderAt('/admin/candidates/16')
    await act(() => router.navigate(`${ROUTES.adminCandidates}?tab=EXCLUDED&page=1`))
    fireEvent.click(screen.getByRole('button', { name }))

    await act(() => router.navigate(-1))

    expect(screen.getByText('후보 상세')).toBeInTheDocument()
  },
)
