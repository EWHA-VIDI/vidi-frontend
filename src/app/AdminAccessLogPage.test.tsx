import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import type { EvidenceViewLog } from '@/features/evidence/types/evidenceViewLog'
import { AdminAccessLogPage } from '@/pages/AdminAccessLogPage'
import { server } from '@/test/mocks/server'
import { createQueryWrapper } from '@/test/queryClient'

const LOGS: EvidenceViewLog[] = [
  {
    viewLogId: 3,
    viewerId: 7,
    viewerName: '한도윤',
    viewedAt: '2026-12-15T05:32:00Z',
    candidateId: 12,
    productName: '루미에 앰플 세럼',
    view: 'COMMENTS',
  },
  {
    viewLogId: 2,
    viewerId: 8,
    viewerName: '오지훈',
    viewedAt: '2026-12-15T02:05:00Z',
    candidateId: 12,
    productName: '루미에 앰플 세럼',
    view: 'ACCOUNTS',
  },
  {
    viewLogId: 1,
    viewerId: 7,
    viewerName: '한도윤',
    // 한국 시간으로는 다음 날이다.
    viewedAt: '2026-12-13T15:10:00Z',
    candidateId: 15,
    productName: '루미에 앰플 세럼',
    view: 'TIMELINE',
  },
]

/** 이름, 후보, 탭 조건을 BE처럼 거른다. 받은 요청의 query를 돌려준다. */
function mockLogs(logs = LOGS) {
  const requests: string[] = []
  server.use(
    http.get('*/api/admin/evidence-view-logs', ({ request }) => {
      const { search, searchParams } = new URL(request.url)
      requests.push(decodeURIComponent(search))
      const candidateId = searchParams.get('candidateId')
      const view = searchParams.get('view')
      const content = logs.filter(
        (log) =>
          log.viewerName.includes(searchParams.get('viewerName') ?? '') &&
          (candidateId === null || log.candidateId === Number(candidateId)) &&
          (view === null || log.view === view),
      )
      return HttpResponse.json({
        content,
        page: Number(searchParams.get('page')),
        size: Number(searchParams.get('size')),
        totalElements: content.length,
        totalPages: content.length > 0 ? 1 : 0,
        hasNext: false,
      })
    }),
  )
  return requests
}

function renderPage(search = '') {
  const router = createMemoryRouter(
    [{ path: ROUTES.adminAccessLogs, element: <AdminAccessLogPage /> }],
    { initialEntries: [`${ROUTES.adminAccessLogs}${search}`] },
  )
  render(<RouterProvider router={router} />, { wrapper: createQueryWrapper() })
  return router
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-14T15:30:00Z') })
})
afterEach(() => {
  vi.useRealTimers()
})

it('열람자, 열람 증거, 한국 시각, 열람 화면을 보여 준다', async () => {
  const requests = mockLogs()
  renderPage()

  await screen.findByRole('table')
  const rows = screen.getAllByRole('row')
  expect(rows[1]).toHaveTextContent('한도윤루미에 앰플 세럼 군집 #122026.12.15 14:32댓글')
  expect(rows[2]).toHaveTextContent('오지훈루미에 앰플 세럼 군집 #122026.12.15 11:05계정')
  expect(rows[3]).toHaveTextContent('한도윤루미에 앰플 세럼 군집 #152026.12.14 00:10시간')
  expect(requests).toEqual(['?page=0&size=11'])
})

it('마지막 페이지를 넘은 주소를 보정한 뒤 뒤로 가면 이전 화면으로 돌아간다', async () => {
  mockLogs()
  const router = renderPage('?viewerName=한도윤')
  await screen.findByRole('table')
  await act(() => router.navigate(`${ROUTES.adminAccessLogs}?page=999`))
  await waitFor(() => expect(router.state.location.search).toBe('?page=1'))

  await act(() => router.navigate(-1))

  expect(decodeURIComponent(router.state.location.search)).toBe('?viewerName=한도윤')
})

it('열람자와 증거 조건을 함께 적용하면 모두 맞는 기록만 남는다', async () => {
  const requests = mockLogs()
  const router = renderPage()
  await screen.findByRole('table')

  fireEvent.click(screen.getByRole('button', { name: '열람자: 열람자 전체' }))
  fireEvent.change(screen.getByLabelText('열람자 이름'), { target: { value: ' 한도 ' } })
  fireEvent.click(screen.getByRole('button', { name: '적용' }))
  expect(await screen.findByRole('button', { name: '열람자: 한도' })).toBeInTheDocument()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: '증거: 증거 전체' }))
  fireEvent.change(screen.getByLabelText('군집 번호'), { target: { value: '#12' } })
  fireEvent.change(screen.getByLabelText('열람 화면'), { target: { value: 'COMMENTS' } })
  fireEvent.click(screen.getByRole('button', { name: '적용' }))

  expect(await screen.findByRole('button', { name: '증거: 군집 #12 · 댓글' })).toBeInTheDocument()
  await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(2))
  expect(requests.at(-1)).toBe('?viewerName=한도&candidateId=12&view=COMMENTS&page=0&size=11')
  expect(router.state.location.search).toContain('candidateId=12')

  fireEvent.click(screen.getByRole('button', { name: '증거: 군집 #12 · 댓글' }))
  fireEvent.click(screen.getByRole('button', { name: '초기화' }))
  await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(3))
})

it('오늘과 최근 7일은 한국 날짜로 조회한다', async () => {
  const requests = mockLogs()
  renderPage()
  await screen.findByRole('table')

  fireEvent.click(screen.getByRole('button', { name: '오늘' }))
  await waitFor(() => expect(requests.at(-1)).toBe('?from=2026-12-15&to=2026-12-15&page=0&size=11'))
  expect(screen.getByRole('button', { name: '오늘' })).toHaveAttribute('aria-pressed', 'true')

  fireEvent.click(screen.getByRole('button', { name: '최근 7일' }))
  await waitFor(() => expect(requests.at(-1)).toBe('?from=2026-12-09&to=2026-12-15&page=0&size=11'))

  fireEvent.click(screen.getByRole('button', { name: '전체' }))
  await waitFor(() =>
    expect(screen.getByRole('button', { name: '전체' })).toHaveAttribute('aria-pressed', 'true'),
  )
})

it('날짜를 직접 고르고, 종료일이 시작일보다 빠르면 적용하지 않는다', async () => {
  const requests = mockLogs()
  renderPage()
  await screen.findByRole('table')

  fireEvent.click(screen.getByRole('button', { name: '날짜: 날짜 선택' }))
  fireEvent.change(screen.getByLabelText('시작일'), { target: { value: '2026-12-10' } })
  fireEvent.change(screen.getByLabelText('종료일'), { target: { value: '2026-12-01' } })
  fireEvent.click(screen.getByRole('button', { name: '적용' }))
  expect(await screen.findByText('종료일은 시작일과 같거나 늦어야 합니다.')).toBeInTheDocument()
  expect(requests).toHaveLength(1)

  fireEvent.change(screen.getByLabelText('종료일'), { target: { value: '2026-12-12' } })
  fireEvent.click(screen.getByRole('button', { name: '적용' }))
  expect(
    await screen.findByRole('button', { name: '날짜: 2026.12.10 ~ 2026.12.12' }),
  ).toBeInTheDocument()
  await waitFor(() => expect(requests.at(-1)).toBe('?from=2026-12-10&to=2026-12-12&page=0&size=11'))
})

it.each(['#', '0', '#0', '12a'])('군집 번호에 %s를 넣으면 적용하지 않는다', async (value) => {
  const requests = mockLogs()
  renderPage()
  await screen.findByRole('table')

  fireEvent.click(screen.getByRole('button', { name: '증거: 증거 전체' }))
  fireEvent.change(screen.getByLabelText('군집 번호'), { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: '적용' }))

  expect(await screen.findByText('군집 번호를 1 이상의 숫자로 입력해 주세요.')).toBeInTheDocument()
  expect(requests).toHaveLength(1)
})

it.each(['?from=2026-02-31&candidateId=abc&view=NOPE&page=0', '?from=2026-12-10&to=2026-12-01'])(
  '주소의 잘못된 조건은 서버에 보내지 않는다 (%s)',
  async (search) => {
    const requests = mockLogs()
    renderPage(search)
    await screen.findByRole('table')
    expect(requests).toEqual(['?page=0&size=11'])
  },
)

it('Esc를 누르거나 바깥을 누르면 조건 창을 닫는다', async () => {
  mockLogs()
  renderPage()
  const button = screen.getByRole('button', { name: '열람자: 열람자 전체' })

  fireEvent.click(button)
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(button).toHaveFocus()

  fireEvent.click(button)
  fireEvent.pointerDown(document.body)
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  await screen.findByRole('table')
})

it('기록이 없을 때와 조건에 맞는 기록이 없을 때를 구분한다', async () => {
  mockLogs([])
  renderPage()
  expect(await screen.findByText('열람 기록 없음')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: '오늘' }))
  expect(await screen.findByText('조건에 맞는 열람 기록 없음')).toBeInTheDocument()
})

it('조회에 실패하면 서버 문구와 다시 시도를 보여 준다', async () => {
  server.use(
    http.get('*/api/admin/evidence-view-logs', () =>
      HttpResponse.json(
        { code: 'FORBIDDEN', message: '접근 권한이 없습니다.', errors: [], traceId: 't-1' },
        { status: 403 },
      ),
    ),
  )
  renderPage()
  expect(await screen.findByRole('alert')).toHaveTextContent('접근 권한이 없습니다.')

  mockLogs()
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }))
  expect(await screen.findByRole('table')).toBeInTheDocument()
})
