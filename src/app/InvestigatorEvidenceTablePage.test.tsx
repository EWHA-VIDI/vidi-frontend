import { createEvent, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import { InvestigatorEvidenceTablePage } from '@/pages/InvestigatorEvidenceTablePage'
import { server } from '@/test/mocks/server'
import { createQueryWrapper } from '@/test/queryClient'

const TABLE_PATH = '/investigator/candidates/12/evidence/table'
const BASE = { candidateId: 12, productName: '루미에 앰플 세럼', viewerName: '한도윤' }

const COMMENTS = Array.from({ length: 21 }, (_, index) => ({
  commentId: `cm_${index}`,
  accountLabel: index === 1 ? null : `계정 ${index}`,
  videoLabel: 'V1',
  minutesAfterUpload: [27, 125, 1500][index] ?? 3000,
  similarity: index === 0 ? 0.936 : null,
  text: `댓글 원문 ${index}`,
  commonExpressions: [],
  lawExpressions: [],
}))

const ACCOUNTS = [
  { accountLabel: '계정 A', accountAgeDays: 41, commentCount: 5, videoCount: 3 },
  { accountLabel: '계정 B', accountAgeDays: 800, commentCount: 3, videoCount: 2 },
  { accountLabel: '계정 C', accountAgeDays: null, commentCount: 1, videoCount: 1 },
]

/** BE처럼 page(0부터)·size로 자른다. 받은 요청의 경로와 query를 돌려준다. */
function mockEvidence() {
  const requests: string[] = []
  const respond =
    (content: readonly unknown[]) =>
    ({ request }: { request: Request }) => {
      const { pathname, search, searchParams } = new URL(request.url)
      requests.push(`${pathname.split('/').at(-1)}${search}`)
      const page = Number(searchParams.get('page'))
      const size = Number(searchParams.get('size'))
      return HttpResponse.json({
        ...BASE,
        content: content.slice(page * size, (page + 1) * size),
        page,
        size,
        hasNext: (page + 1) * size < content.length,
      })
    }
  server.use(
    http.get('*/api/candidates/12/evidence/comments', respond(COMMENTS)),
    http.get('*/api/candidates/12/evidence/accounts', respond(ACCOUNTS)),
  )
  return requests
}

function renderAt(path: string, state?: unknown) {
  const [pathname, search = ''] = path.split('?')
  const router = createMemoryRouter(
    [
      {
        path: ROUTES.investigatorCandidateEvidenceTable,
        element: <InvestigatorEvidenceTablePage />,
      },
      { path: ROUTES.investigatorCandidateDetail, element: <p>후보 상세</p> },
      { path: ROUTES.investigatorCandidates, element: <p>후보 목록</p> },
    ],
    { initialEntries: [{ pathname, search: search && `?${search}`, state }] },
  )
  render(<RouterProvider router={router} />, { wrapper: createQueryWrapper() })
  return router
}

it('댓글 표를 보여 주고, 계정 증거는 열기 전까지 요청하지 않는다', async () => {
  const requests = mockEvidence()
  renderAt(TABLE_PATH)

  await screen.findByRole('table')
  const rows = screen.getAllByRole('row')
  expect(rows[1]).toHaveTextContent('계정 0댓글 원문 027분 후94%')
  expect(rows[2]).toHaveTextContent('정보 없음댓글 원문 12시간 후')
  expect(rows[3]).toHaveTextContent('계정 2댓글 원문 21일 후')
  expect(screen.getByText('루미에 앰플 세럼')).toBeInTheDocument()
  expect(requests).toEqual(['comments?page=0&size=20'])
})

it('계정 탭을 열면 계정 표를 보여 주고, 탭을 다시 열 때마다 새로 요청해 열람 기록이 남는다', async () => {
  const requests = mockEvidence()
  renderAt(TABLE_PATH)
  await screen.findByRole('table')

  fireEvent.click(screen.getByRole('button', { name: '계정' }))
  expect(await screen.findByText('계정 A')).toBeInTheDocument()
  const rows = screen.getAllByRole('row')
  expect(rows[1]).toHaveTextContent('계정 A41일5개3개')
  expect(rows[2]).toHaveTextContent('계정 B2년3개2개')
  expect(rows[3]).toHaveTextContent('계정 C정보 없음1개1개')
  // 한 페이지뿐이면 페이지 버튼을 숨긴다.
  expect(screen.queryByRole('navigation', { name: '페이지' })).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: '댓글' }))
  expect(await screen.findByText('댓글 원문 0')).toBeInTheDocument()
  await waitFor(() =>
    expect(requests).toEqual([
      'comments?page=0&size=20',
      'accounts?page=0&size=20',
      'comments?page=0&size=20',
    ]),
  )
})

it('다음 페이지가 있을 때만 다음 번호를 보여 준다', async () => {
  mockEvidence()
  renderAt(TABLE_PATH)
  await screen.findByRole('table')
  expect(screen.queryByRole('button', { name: '3' })).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: '다음 페이지' }))

  // 1페이지가 보이는 동안 1페이지의 '다음 있음'으로 3페이지 번호를 만들지 않는다.
  expect(screen.getByRole('table').closest('[inert]')).not.toBeNull()
  expect(screen.queryByText('3')).not.toBeInTheDocument()
  expect(await screen.findByText('댓글 원문 20')).toBeInTheDocument()
  expect(screen.getByRole('table').closest('[inert]')).toBeNull()
  expect(screen.getByRole('button', { name: '다음 페이지' })).toBeDisabled()
})

it('표 위에 열람자 워터마크를 깔고 복사와 드래그를 막는다', async () => {
  mockEvidence()
  renderAt(TABLE_PATH)
  const table = await screen.findByRole('table')

  expect(screen.getByTestId('evidence-watermark')).toHaveTextContent('한도윤 조사관')
  for (const event of [
    createEvent.copy(table),
    createEvent.cut(table),
    createEvent.dragStart(table),
  ]) {
    fireEvent(table, event)
    expect(event.defaultPrevented).toBe(true)
  }
  expect(screen.queryByRole('button', { name: /다운로드|내보내기/ })).not.toBeInTheDocument()
})

it('탭을 바꾼 뒤 후보 상세로 돌아가도 보던 목록 주소를 넘긴다', async () => {
  mockEvidence()
  const from = '/investigator/candidates?tab=DONE&page=2'
  const router = renderAt(TABLE_PATH, { from })
  await screen.findByRole('table')
  fireEvent.click(screen.getByRole('button', { name: '계정' }))
  await screen.findByText('계정 A')

  fireEvent.click(screen.getByRole('link', { name: '후보 상세로 돌아가기' }))

  expect(await screen.findByText('후보 상세')).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/investigator/candidates/12')
  expect(router.state.location.state).toEqual({ from })
})

it('조회에 실패하면 증거 없음으로 보이지 않게 안내하고 다시 시도한다', async () => {
  server.use(
    http.get('*/api/candidates/12/evidence/comments', () =>
      HttpResponse.json(
        { code: 'FORBIDDEN', message: '접근 권한이 없습니다.', errors: [], traceId: 't-1' },
        { status: 403 },
      ),
    ),
  )
  renderAt(TABLE_PATH)

  expect(await screen.findByRole('alert')).toHaveTextContent('접근 권한이 없습니다.')
  expect(screen.queryByText('표시할 증거 없음')).not.toBeInTheDocument()

  mockEvidence()
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }))
  expect(await screen.findByRole('table')).toBeInTheDocument()
})

it('전달되지 않은 후보는 찾을 수 없다고 안내한다', async () => {
  server.use(
    http.get('*/api/candidates/12/evidence/comments', () =>
      HttpResponse.json(
        {
          code: 'NOT_FOUND',
          message: '요청한 리소스를 찾을 수 없습니다.',
          errors: [],
          traceId: null,
        },
        { status: 404 },
      ),
    ),
  )
  renderAt(TABLE_PATH)
  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('증거를 찾을 수 없습니다')
  expect(alert).toHaveTextContent('요청한 리소스를 찾을 수 없습니다.')
})

it('숫자가 아닌 군집 번호는 서버에 묻지 않는다', async () => {
  renderAt('/investigator/candidates/abc/evidence/table')
  fireEvent.click(await screen.findByRole('button', { name: '조사 후보 목록으로' }))
  expect(await screen.findByText('후보 목록')).toBeInTheDocument()
})

it('조회가 서버 오류로 실패해도 열람 기록이 겹치지 않게 자동으로 다시 요청하지 않는다', async () => {
  let count = 0
  server.use(
    http.get('*/api/candidates/12/evidence/comments', () => {
      count += 1
      return HttpResponse.json(
        { code: 'INTERNAL_ERROR', message: '오류', errors: [], traceId: 't-1' },
        { status: 500 },
      )
    }),
  )
  renderAt(TABLE_PATH)

  expect(await screen.findByRole('alert')).toHaveTextContent('증거를 불러오지 못했습니다')
  expect(count).toBe(1)
})
