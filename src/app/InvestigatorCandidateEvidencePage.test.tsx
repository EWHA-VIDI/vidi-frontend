import { fireEvent, render, screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import type {
  AccountEvidence,
  CommentEvidence,
  TimelineEvidence,
} from '@/features/evidence/types/evidence'
import { InvestigatorCandidateEvidencePage } from '@/pages/InvestigatorCandidateEvidencePage'
import { server } from '@/test/mocks/server'
import { createQueryWrapper } from '@/test/queryClient'

const EVIDENCE_PATH = '*/api/candidates/:candidateId/evidence'
const BASE = { candidateId: 12, productName: '루미에 앰플 세럼', viewerName: '한도윤' }

const COMMENTS: CommentEvidence = {
  ...BASE,
  content: [
    {
      commentId: 'cm_1',
      accountLabel: '계정 A',
      videoLabel: 'V1',
      minutesAfterUpload: 27,
      similarity: 0.94,
      text: '저도 이거 쓰고 진정됐어요 추천',
      commonExpressions: [{ start: 3, end: 14 }],
      lawExpressions: [],
    },
    {
      commentId: 'cm_2',
      accountLabel: null,
      videoLabel: 'V2',
      minutesAfterUpload: 1500,
      similarity: null,
      text: '좋아요',
      commonExpressions: [],
      lawExpressions: [],
    },
  ],
  page: 0,
  size: 5,
  hasNext: true,
}

const TIMELINE: TimelineEvidence = {
  ...BASE,
  bucketHours: 1,
  buckets: [
    { fromHour: 0, commentCount: 6 },
    { fromHour: 2, commentCount: 5 },
    { fromHour: 4, commentCount: 3 },
    { fromHour: 30, commentCount: 4 },
  ],
  earlyWindowHours: 6,
  earlyShare: 0.78,
  baselineEarlyShare: 0.18,
}

const ACCOUNTS: AccountEvidence = {
  ...BASE,
  content: [
    { accountLabel: '계정 A', accountAgeDays: 12, commentCount: 4, videoCount: 2 },
    { accountLabel: '계정 B', accountAgeDays: 800, commentCount: 3, videoCount: 1 },
    { accountLabel: '계정 C', accountAgeDays: null, commentCount: 1, videoCount: 1 },
  ],
  page: 0,
  size: 10,
  hasNext: false,
}

/** 증거 API를 흉내 내고 요청한 주소(경로 끝과 쿼리)를 기록한다. */
function mockEvidence({ timeline = TIMELINE }: { timeline?: TimelineEvidence } = {}) {
  const requests: string[] = []
  const record = (request: Request) => {
    const { pathname, search } = new URL(request.url)
    requests.push(`${pathname.split('/').at(-1)}${search}`)
  }
  server.use(
    http.get(`${EVIDENCE_PATH}/comments`, ({ request }) => {
      record(request)
      const page = Number(new URL(request.url).searchParams.get('page'))
      return HttpResponse.json(page === 0 ? COMMENTS : { ...COMMENTS, page, hasNext: false })
    }),
    http.get(`${EVIDENCE_PATH}/timeline`, ({ request }) => {
      record(request)
      return HttpResponse.json(timeline)
    }),
    http.get(`${EVIDENCE_PATH}/accounts`, ({ request }) => {
      record(request)
      return HttpResponse.json(ACCOUNTS)
    }),
  )
  return requests
}

function mockCommentsError(status: number, code: string) {
  server.use(
    http.get(`${EVIDENCE_PATH}/comments`, () =>
      HttpResponse.json({ code, message: '오류', errors: [], traceId: 't-1' }, { status }),
    ),
  )
}

beforeEach(() => {
  server.use(
    http.get('*/api/investigator/candidates/:candidateId', () =>
      HttpResponse.json({ candidateId: 12, productName: '루미에 앰플 세럼' }),
    ),
  )
})

function renderAt(path: string, from?: string) {
  const router = createMemoryRouter(
    [
      { path: ROUTES.investigatorCandidates, element: <p>후보 목록</p> },
      { path: ROUTES.investigatorCandidateDetail, element: <p>후보 상세</p> },
      {
        path: ROUTES.investigatorCandidateEvidence,
        element: <InvestigatorCandidateEvidencePage />,
      },
    ],
    {
      initialEntries: [
        {
          pathname: `${ROUTES.investigatorCandidates}/${path.split('?')[0]}/evidence`,
          search: path.includes('?') ? `?${path.split('?')[1]}` : '',
          state: { from },
        },
      ],
    },
  )
  render(<RouterProvider router={router} />, { wrapper: createQueryWrapper() })
  return router
}

it('댓글 탭에 계정 라벨, 경과 시간, 유사도와 공통 표현을 보여 준다', async () => {
  mockEvidence()
  renderAt('12')

  const [first, second] = await screen.findAllByRole('listitem')
  expect(first).toHaveTextContent('계정 A')
  expect(first).toHaveTextContent('영상 업로드 27분 후')
  expect(first).toHaveTextContent('유사도 94%')
  expect(first).toHaveTextContent('저도 이거 쓰고 진정됐어요 추천')
  expect(first?.querySelector('mark')).toHaveTextContent(/^이거 쓰고 진정됐어요$/)

  expect(second).toHaveTextContent('작성자 정보 없음')
  expect(second).toHaveTextContent('영상 업로드 1일 후')
  expect(second).not.toHaveTextContent('유사도')
  expect(second?.querySelector('mark')).toBeNull()
})

it('시간 탭에 집중 구간 비율과 시간대별 댓글 수를 보여 준다', async () => {
  mockEvidence()
  renderAt('12')

  fireEvent.click(await screen.findByRole('tab', { name: '시간' }))

  expect(await screen.findByText('78%')).toBeInTheDocument()
  expect(screen.getByText('18개 중 14개가 업로드 6시간 안에')).toBeInTheDocument()
  const bars = within(screen.getByRole('list', { name: '업로드 후 시간대별 댓글 수' }))
  expect(bars.getAllByRole('listitem').map((bar) => bar.textContent)).toEqual([
    '1시간 댓글 6개',
    '3시간 댓글 5개',
    '6시간 댓글 3개',
    '12시간 댓글 0개',
    '24시간 댓글 0개',
    '72시간 댓글 4개',
    '168시간 댓글 0개',
  ])
})

it('댓글이 없어 비율이 없으면 차트 대신 안내한다', async () => {
  mockEvidence({ timeline: { ...TIMELINE, buckets: [], earlyShare: null } })
  renderAt('12?tab=TIMELINE')

  expect(await screen.findByText('표시할 댓글이 없습니다.')).toBeInTheDocument()
})

it('계정 탭에 가입 기간, 댓글 수, 활동 영상 수를 보여 준다', async () => {
  mockEvidence()
  renderAt('12?tab=ACCOUNTS')

  const accounts = await screen.findAllByRole('listitem')
  expect(accounts.map((account) => account.textContent)).toEqual([
    '계정 A가입 12일댓글 4영상 2',
    '계정 B가입 2년댓글 3영상 1',
    '계정 C가입일 정보 없음댓글 1영상 1',
  ])
})

it('보고 있는 탭만 조회하고 다시 열면 열람 기록이 남도록 새로 조회한다', async () => {
  const requests = mockEvidence()
  renderAt('12')

  await screen.findByText('계정 A')
  expect(requests).toEqual(['comments?page=0&size=5'])

  fireEvent.click(screen.getByRole('tab', { name: '계정' }))
  await screen.findByText('가입 12일')
  fireEvent.click(screen.getByRole('tab', { name: '댓글' }))
  await screen.findByText('유사도 94%')
  expect(requests).toEqual([
    'comments?page=0&size=5',
    'accounts?page=0&size=10',
    'comments?page=0&size=5',
  ])
})

it('탭을 바꾸는 동안에도 열람자 이름 워터마크를 유지한다', async () => {
  mockEvidence()
  renderAt('12')

  await screen.findByText('계정 A')
  expect(screen.getByTestId('evidence-watermark')).toHaveTextContent('한도윤 조사관')
  fireEvent.click(screen.getByRole('tab', { name: '시간' }))
  expect(screen.getByTestId('evidence-watermark')).toHaveTextContent('한도윤 조사관')
  expect(await screen.findByText('78%')).toBeInTheDocument()
})

it('화살표 키로 탭을 옮긴다', async () => {
  mockEvidence()
  renderAt('12')

  const commentTab = await screen.findByRole('tab', { name: '댓글' })
  fireEvent.keyDown(commentTab, { key: 'ArrowLeft' })

  const accountTab = screen.getByRole('tab', { name: '계정' })
  expect(accountTab).toHaveAttribute('aria-selected', 'true')
  expect(accountTab).toHaveFocus()
  expect(await screen.findByText('가입 12일')).toBeInTheDocument()
})

it('다음 페이지를 불러오고, 후보 상세로 돌아가도 보던 목록 주소를 잃지 않는다', async () => {
  const requests = mockEvidence()
  const from = `${ROUTES.investigatorCandidates}?tab=DONE&page=2`
  const router = renderAt('12', from)

  await screen.findByText('계정 A')
  fireEvent.click(screen.getByRole('button', { name: '다음 페이지' }))
  // 1페이지의 '다음 있음'으로 3페이지 번호를 만들지 않는다.
  expect(screen.getByText('계정 A').closest('[inert]')).not.toBeNull()
  expect(screen.queryByText('3')).not.toBeInTheDocument()
  await vi.waitFor(() => expect(requests).toContain('comments?page=1&size=5'))
  await vi.waitFor(() => expect(screen.getByText('계정 A').closest('[inert]')).toBeNull())
  expect(screen.getByRole('button', { name: '다음 페이지' })).toBeDisabled()

  fireEvent.click(screen.getByRole('link', { name: '후보 상세로 돌아가기' }))
  expect(await screen.findByText('후보 상세')).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/investigator/candidates/12')
  expect(router.state.location.state).toEqual({ from })
})

it('조회에 실패해도 제품과 탭을 유지하고 다시 조회로 불러온다', async () => {
  mockCommentsError(403, 'FORBIDDEN')
  renderAt('12')

  expect(await screen.findByRole('alert')).toHaveTextContent('증거가 없다는 뜻이 아닙니다.')
  expect(await screen.findByText('루미에 앰플 세럼')).toBeInTheDocument()
  expect(screen.getByRole('tab', { name: '시간' })).toBeInTheDocument()

  mockEvidence()
  fireEvent.click(screen.getByRole('button', { name: '다시 조회' }))
  expect(await screen.findByText('계정 A')).toBeInTheDocument()
})

it('없거나 전달되지 않은 후보면 찾을 수 없다고 안내한다', async () => {
  mockCommentsError(404, 'NOT_FOUND')
  renderAt('999')

  expect(await screen.findByRole('alert')).toHaveTextContent('조사 후보를 찾을 수 없습니다')
})

it('후보 번호가 숫자가 아니면 요청하지 않고 찾을 수 없다고 안내한다', async () => {
  const requests = mockEvidence()
  renderAt('abc')

  expect(await screen.findByRole('alert')).toHaveTextContent('조사 후보를 찾을 수 없습니다')
  expect(requests).toEqual([])
})

it('조회가 서버 오류로 실패해도 열람 기록이 겹치지 않게 자동으로 다시 요청하지 않는다', async () => {
  let count = 0
  server.use(
    http.get(`${EVIDENCE_PATH}/comments`, () => {
      count += 1
      return HttpResponse.json(
        { code: 'INTERNAL_ERROR', message: '오류', errors: [], traceId: 't-1' },
        { status: 500 },
      )
    }),
  )
  renderAt('12')

  expect(await screen.findByRole('alert')).toHaveTextContent('증거를 불러오지 못했습니다')
  expect(count).toBe(1)
})
