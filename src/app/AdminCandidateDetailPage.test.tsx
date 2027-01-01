import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import { AdminCandidateDetailPage } from '@/pages/AdminCandidateDetailPage'

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: ROUTES.adminCandidates, element: <p>탐지 후보 목록</p> },
      { path: ROUTES.adminCandidateDetail, element: <AdminCandidateDetailPage /> },
      { path: ROUTES.adminFeedback, element: <p>피드백 목록</p> },
    ],
    { initialEntries: [path] },
  )
  render(<RouterProvider router={router} />)
  return router
}

it('검토 의견 없이 전달하면 확인창을 열지 않고 의견 입력을 안내한다', async () => {
  renderAt('/admin/candidates/15')

  fireEvent.click(screen.getByRole('button', { name: '조사관에게 전달' }))

  expect(
    await screen.findByText('검토 의견을 입력해야 전달하거나 제외할 수 있습니다.'),
  ).toBeInTheDocument()
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
})

it('공백만 입력해도 의견 누락으로 본다', async () => {
  renderAt('/admin/candidates/15')

  fireEvent.change(screen.getByRole('textbox', { name: /검토 의견/ }), {
    target: { value: '   ' },
  })
  fireEvent.click(screen.getByRole('button', { name: '제외' }))

  expect(
    await screen.findByText('검토 의견을 입력해야 전달하거나 제외할 수 있습니다.'),
  ).toBeInTheDocument()
})

it('의견을 입력하고 전달을 확정하면 탐지 후보 목록으로 돌아간다', async () => {
  const router = renderAt('/admin/candidates/15')

  fireEvent.change(screen.getByRole('textbox', { name: /검토 의견/ }), {
    target: { value: '계정 반복 패턴이 뚜렷함' },
  })
  fireEvent.click(screen.getByRole('button', { name: '조사관에게 전달' }))

  const dialog = await screen.findByRole('alertdialog', {
    name: '루미에 앰플 세럼 군집 #15 후보를 조사관에게 전달하시겠습니까?',
  })
  fireEvent.click(within(dialog).getByRole('button', { name: '전달' }))

  expect(await screen.findByText('탐지 후보 목록')).toBeInTheDocument()
  expect(router.state.location.pathname).toBe(ROUTES.adminCandidates)
})

it('제외 확인창에서 취소하면 화면에 그대로 남는다', async () => {
  const router = renderAt('/admin/candidates/15')

  fireEvent.change(screen.getByRole('textbox', { name: /검토 의견/ }), {
    target: { value: '패턴 차이가 작음' },
  })
  fireEvent.click(screen.getByRole('button', { name: '제외' }))
  const dialog = await screen.findByRole('alertdialog', {
    name: '루미에 앰플 세럼 군집 #15 후보를 제외하시겠습니까?',
  })
  fireEvent.click(within(dialog).getByRole('button', { name: '취소' }))

  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  expect(screen.getByRole('textbox', { name: /검토 의견/ })).toHaveValue('패턴 차이가 작음')
  expect(router.state.location.pathname).toBe('/admin/candidates/15')
})

it('처리한 후보는 검토 의견을 읽기 전용으로 보여 주고 피드백을 함께 보여 준다', () => {
  renderAt('/admin/candidates/12')

  expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: '조사관에게 전달' })).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: '관리자 메모' })).toBeInTheDocument()
  expect(screen.getByText('같은 계정으로 묶인 근거를 찾기 어렵습니다.')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '피드백 전체 보기' })).toHaveAttribute(
    'href',
    '/admin/feedback?candidateId=12',
  )
})

it('전달했지만 받은 피드백이 없으면 전체 보기 링크를 보여 주지 않는다', () => {
  renderAt('/admin/candidates/14')

  expect(screen.getByText('아직 받은 피드백이 없습니다.')).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: '피드백 전체 보기' })).not.toBeInTheDocument()
})

it('제외한 후보에는 피드백 카드를 보여 주지 않는다', () => {
  renderAt('/admin/candidates/8')

  expect(screen.getByText('같은 제품의 일반 후기와 패턴 차이가 작음')).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: '피드백' })).not.toBeInTheDocument()
})

it('없는 후보면 찾을 수 없다고 안내한다', () => {
  renderAt('/admin/candidates/999')

  expect(screen.getByRole('alert')).toHaveTextContent('후보를 찾을 수 없습니다')
})

it('목록에서 넘겨준 주소가 있으면 그 목록과 필터로 돌아간다', async () => {
  const router = createMemoryRouter(
    [
      { path: ROUTES.adminReviews, element: <p>검토 이력 목록</p> },
      { path: ROUTES.adminCandidateDetail, element: <AdminCandidateDetailPage /> },
    ],
    {
      initialEntries: [
        { pathname: '/admin/candidates/8', state: { from: '/admin/reviews?tab=EXCLUDED&page=1' } },
      ],
    },
  )
  render(<RouterProvider router={router} />)

  fireEvent.click(screen.getByRole('link', { name: '검토 이력' }))

  expect(await screen.findByText('검토 이력 목록')).toBeInTheDocument()
  expect(router.state.location.search).toBe('?tab=EXCLUDED&page=1')
})
