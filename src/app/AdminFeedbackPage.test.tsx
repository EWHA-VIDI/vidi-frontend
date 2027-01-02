import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import { AdminFeedbackPage } from '@/pages/AdminFeedbackPage'

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: ROUTES.adminFeedback, element: <AdminFeedbackPage /> },
      { path: ROUTES.adminCandidateDetail, element: <p>후보 상세</p> },
    ],
    { initialEntries: [path] },
  )
  render(<RouterProvider router={router} />)
  return router
}

it('조사관이 보낸 의견을 최신순으로 후보·작성자·받은 날과 함께 보여 준다', () => {
  renderAt(ROUTES.adminFeedback)

  const rows = within(screen.getByRole('table')).getAllByRole('row').slice(1)
  expect(rows).toHaveLength(3)
  expect(rows[0]).toHaveTextContent('같은 계정으로 묶인 근거를 찾기 어렵습니다.')
  expect(rows[0]).toHaveTextContent('루미에 앰플 세럼 #12')
  expect(rows[0]).toHaveTextContent('한도윤')
  expect(rows[0]).toHaveTextContent('2026.11.06')
  expect(screen.queryByRole('link', { name: '모든 후보 보기' })).not.toBeInTheDocument()
})

it('의견을 누르면 해당 후보 상세로 이동한다', async () => {
  const router = renderAt(ROUTES.adminFeedback)

  fireEvent.click(screen.getByRole('link', { name: /V3 영상 댓글 원문도/ }))

  expect(await screen.findByText('후보 상세')).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/admin/candidates/13')
})

it('후보 상세에서 들어오면 후보 이름과 그 후보의 피드백만 보여 주고, 모든 후보 보기로 넓힐 수 있다', async () => {
  const router = renderAt(`${ROUTES.adminFeedback}?candidateId=12&page=1`)

  expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(2)
  expect(within(screen.getByRole('banner')).getByText('루미에 앰플 세럼 #12')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('link', { name: '모든 후보 보기' }))

  expect(await screen.findAllByRole('row')).toHaveLength(4)
  expect(router.state.location.search).toBe('')
  expect(screen.queryByRole('link', { name: '모든 후보 보기' })).not.toBeInTheDocument()
})

it('피드백이 없는 후보면 빈 상태를 보여 준다', () => {
  renderAt(`${ROUTES.adminFeedback}?candidateId=14`)

  expect(screen.getByRole('status')).toHaveTextContent('받은 피드백이 없습니다')
  expect(screen.getByRole('link', { name: '모든 후보 보기' })).toBeInTheDocument()
  expect(within(screen.getByRole('banner')).queryByText(/#/)).not.toBeInTheDocument()
})

it('page를 보정한 뒤 뒤로 가면 이전 화면으로 돌아간다', async () => {
  const router = renderAt('/admin/candidates/13')
  await act(() => router.navigate(`${ROUTES.adminFeedback}?page=999`))
  expect(router.state.location.search).toBe('?page=1')

  await act(() => router.navigate(-1))

  expect(await screen.findByText('후보 상세')).toBeInTheDocument()
})

it('page를 보정하기 전 첫 화면에 빈 목록 안내를 그리지 않는다', () => {
  // effect가 실행되지 않는 서버 렌더링으로 보정 직전 화면을 확인한다.
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={[`${ROUTES.adminFeedback}?page=999`]}>
      <AdminFeedbackPage />
    </MemoryRouter>,
  )

  expect(html).toContain('피드백')
  expect(html).not.toContain('받은 피드백이 없습니다')
})
