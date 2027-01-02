import { fireEvent, render, screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import type { InvestigationCandidateDetail } from '@/features/investigation/types/investigation'
import { InvestigatorCandidateDetailPage } from '@/pages/InvestigatorCandidateDetailPage'
import { server } from '@/test/mocks/server'
import { createQueryWrapper } from '@/test/queryClient'

const API_PATH = '*/api/investigator/candidates/:candidateId'

const CANDIDATE: InvestigationCandidateDetail = {
  candidateId: 12,
  productId: 3,
  productName: '루미에 앰플 세럼',
  score: 92,
  forwardedAt: '2026-11-05T15:30:00Z',
  forwardedBy: '서지안',
  adminMemo: '계정 반복 패턴이 뚜렷함. 시간 신호 확인 요망',
  sameProductClusters: [{ candidateId: 16 }],
  signals: {
    account: { score: 81, evidences: ['같은 계정 4개가 영상 3개에 반복 등장'] },
    sentence: { score: 84, evidences: ['구조가 닮은 댓글 12건'] },
    time: { score: null, evidences: [] },
  },
  graph: {
    videos: [
      { label: 'V1', videoId: 'video-1', title: '건조한 피부 앰플 추천', accountCount: 4 },
      { label: 'V2', videoId: 'video-2', title: '겨울 세럼 비교', accountCount: 3 },
    ],
    moreVideoCount: 3,
  },
  investigation: null,
}

/** 후보 번호만 바꿔 돌려주고, 요청받은 번호를 기록한다. */
function mockCandidate(overrides: Partial<InvestigationCandidateDetail> = {}) {
  const requestedIds: string[] = []
  server.use(
    http.get(API_PATH, ({ params }) => {
      requestedIds.push(String(params.candidateId))
      return HttpResponse.json({
        ...CANDIDATE,
        candidateId: Number(params.candidateId),
        ...overrides,
      })
    }),
  )
  return requestedIds
}

function mockError(status: number, code: string, message: string) {
  server.use(
    http.get(API_PATH, () =>
      HttpResponse.json({ code, message, errors: [], traceId: 't-1' }, { status }),
    ),
  )
}

function renderAt(candidateId: string, from?: string) {
  const router = createMemoryRouter(
    [
      { path: ROUTES.investigatorCandidates, element: <p>후보 목록</p> },
      { path: ROUTES.investigatorCandidateDetail, element: <InvestigatorCandidateDetailPage /> },
      { path: ROUTES.investigatorCandidateEvidence, element: <p>증거 화면</p> },
      { path: ROUTES.investigatorCandidateEvidenceTable, element: <p>증거 화면</p> },
    ],
    {
      initialEntries: [
        { pathname: `${ROUTES.investigatorCandidates}/${candidateId}`, state: { from } },
      ],
    },
  )
  render(<RouterProvider router={router} />, { wrapper: createQueryWrapper() })
  return router
}

it('관리자 메모, 신호별 점수와 근거, 관계 그래프를 보여 준다', async () => {
  mockCandidate()
  renderAt('12')

  expect(
    await screen.findByRole('heading', { name: '루미에 앰플 세럼 군집 #12' }),
  ).toBeInTheDocument()

  const memo = screen.getByRole('region', { name: '관리자 메모' })
  expect(memo).toHaveTextContent('계정 반복 패턴이 뚜렷함. 시간 신호 확인 요망')
  expect(screen.getByText('서지안')).toBeInTheDocument()
  // UTC 15:30은 한국 시간으로 다음 날이다.
  expect(screen.getByText('2026.11.06')).toBeInTheDocument()

  const account = screen.getByRole('listitem', { name: '계정 신호' })
  expect(account).toHaveTextContent('81')
  expect(account).toHaveTextContent('같은 계정 4개가 영상 3개에 반복 등장')
  expect(screen.getByRole('listitem', { name: '시간 신호' })).toHaveTextContent('점수 없음')

  expect(
    screen.getByRole('img', { name: '점수 92. V1 계정 4, V2 계정 3, 그 밖의 영상 3개' }),
  ).toBeInTheDocument()
})

it('조사 결과를 저장하기 전에는 저장한 결과가 없다고 안내한다', async () => {
  mockCandidate()
  renderAt('12')

  const card = await screen.findByRole('region', { name: '조사 결과' })
  expect(card).toHaveTextContent('아직 저장한 조사 결과가 없습니다.')
})

it.each([
  ['SUSPECTED', '광고 의심'],
  ['NOT_AD', '광고 아님'],
  ['HOLD', '보류'],
] as const)('저장한 결과 %s를 %s로 저장 시각과 함께 보여 준다', async (result, label) => {
  mockCandidate({ investigation: { result, savedAt: '2026-11-06T01:12:00Z' } })
  renderAt('12')

  const card = await screen.findByRole('region', { name: '조사 결과' })
  expect(within(card).getByText(label)).toBeInTheDocument()
  expect(card).toHaveTextContent('2026.11.06 10:12')
})

it('관리자 메모가 비었으면 메모가 없다고 안내한다', async () => {
  mockCandidate({ adminMemo: '' })
  renderAt('12')

  expect(await screen.findByText('남긴 메모가 없습니다.')).toBeInTheDocument()
})

it('같은 제품의 다른 군집으로 옮겨도 처음 보던 목록으로 돌아간다', async () => {
  const requestedIds = mockCandidate()
  const from = `${ROUTES.investigatorCandidates}?tab=DONE&page=2`
  const router = renderAt('12', from)

  fireEvent.click(await screen.findByRole('link', { name: '#16' }))
  expect(
    await screen.findByRole('heading', { name: '루미에 앰플 세럼 군집 #16' }),
  ).toBeInTheDocument()
  expect(requestedIds).toEqual(['12', '16'])

  fireEvent.click(screen.getByRole('link', { name: '조사 후보' }))
  expect(await screen.findByText('후보 목록')).toBeInTheDocument()
  expect(router.state.location.search).toBe('?tab=DONE&page=2')
})

it.each([
  ['증거 상세 보기', '/investigator/candidates/12/evidence'],
  ['표 보기', '/investigator/candidates/12/evidence/table'],
])('%s를 누르면 그 후보의 화면으로 이동한다', async (name, pathname) => {
  mockCandidate()
  const router = renderAt('12')

  fireEvent.click(await screen.findByRole('link', { name }))

  expect(await screen.findByText('증거 화면')).toBeInTheDocument()
  expect(router.state.location.pathname).toBe(pathname)
})

it('없거나 전달되지 않은 후보면 찾을 수 없다고 안내하고 목록으로 보낸다', async () => {
  mockError(404, 'NOT_FOUND', '요청한 리소스를 찾을 수 없습니다.')
  renderAt('999')

  expect(await screen.findByRole('alert')).toHaveTextContent('조사 후보를 찾을 수 없습니다')
  fireEvent.click(screen.getByRole('button', { name: '조사 후보 목록으로' }))
  expect(await screen.findByText('후보 목록')).toBeInTheDocument()
})

it('후보 번호가 숫자가 아니면 요청하지 않고 찾을 수 없다고 안내한다', async () => {
  const requestedIds = mockCandidate()
  renderAt('abc')

  expect(await screen.findByRole('alert')).toHaveTextContent('조사 후보를 찾을 수 없습니다')
  expect(requestedIds).toEqual([])
})

it('조회에 실패하면 서버 문구를 보여 주고 다시 시도로 불러온다', async () => {
  mockError(403, 'FORBIDDEN', '접근 권한이 없습니다.')
  renderAt('12')

  expect(await screen.findByRole('alert')).toHaveTextContent('접근 권한이 없습니다.')

  mockCandidate()
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }))
  expect(await screen.findByRole('region', { name: '관리자 메모' })).toBeInTheDocument()
})
