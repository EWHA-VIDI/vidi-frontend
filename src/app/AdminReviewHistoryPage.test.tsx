import { fireEvent, render, screen, within } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import { AdminReviewHistoryPage } from '@/pages/AdminReviewHistoryPage'

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: ROUTES.adminReviews, element: <AdminReviewHistoryPage /> },
      { path: ROUTES.adminCandidateDetail, element: <p>후보 상세</p> },
    ],
    { initialEntries: [path] },
  )
  render(<RouterProvider router={router} />)
  return router
}

function rows() {
  return within(screen.getByRole('table'))
    .getAllByRole('link')
    .map((link) => link.textContent)
}

it('처리한 후보를 최근 검토 순으로 보여 준다', () => {
  renderAt(ROUTES.adminReviews)

  expect(rows().slice(0, 4)).toEqual([
    '루미에 앰플 세럼#12',
    '데일리핏 커버 쿠션#13',
    '모이스트 선스틱#14',
    '시카 리페어 크림#9',
  ])
  expect(screen.queryByText('벨벳 무드 립틴트')).not.toBeInTheDocument()
})

it('제외 탭은 제외한 후보만 보여 준다', () => {
  renderAt(ROUTES.adminReviews)

  fireEvent.click(screen.getByRole('button', { name: '제외' }))

  expect(rows()).toEqual(['아쿠아 톤업 토너#8', '수분 장벽 크림#2'])
})

it('이력을 누르면 해당 후보 상세로 이동한다', async () => {
  const router = renderAt(ROUTES.adminReviews)

  fireEvent.click(screen.getByRole('link', { name: '아쿠아 톤업 토너#8' }))

  expect(await screen.findByText('후보 상세')).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/admin/candidates/8')
})

it('page를 보정하기 전 첫 화면에 빈 목록 안내를 그리지 않는다', () => {
  // effect가 실행되지 않는 서버 렌더링으로 보정 직전 화면을 확인한다.
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={[`${ROUTES.adminReviews}?page=999`]}>
      <AdminReviewHistoryPage />
    </MemoryRouter>,
  )

  expect(html).toContain('검토 이력')
  expect(html).not.toContain('탐지 후보를 전달하거나 제외하면')
})
