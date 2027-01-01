import { onlineManager } from '@tanstack/react-query'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import type { InvestigationCandidateSummary } from '@/features/investigation/types/investigation'
import { InvestigatorCandidateListPage } from '@/pages/InvestigatorCandidateListPage'
import { server } from '@/test/mocks/server'
import { createQueryWrapper, createTestQueryClient } from '@/test/queryClient'

const API_PATH = '*/api/investigator/candidates'

// 14번부터 1번까지 전달일 최신순. 짝수 번호는 조사를 완료한 후보다.
const CANDIDATES: InvestigationCandidateSummary[] = Array.from({ length: 14 }, (_, index) => {
  const candidateId = 14 - index
  return {
    candidateId,
    productId: candidateId,
    productName: `제품 ${candidateId}`,
    score: 80 + candidateId,
    forwardedAt: `2026-11-${String(candidateId).padStart(2, '0')}`,
    investigated: candidateId % 2 === 0,
  }
})

/** BE처럼 status로 거르고 page(0부터)·size로 자른다. 받은 요청의 query를 돌려준다. */
function mockCandidates(candidates = CANDIDATES) {
  const requests: string[] = []
  server.use(
    http.get(API_PATH, ({ request }) => {
      const { search, searchParams } = new URL(request.url)
      requests.push(search)
      const status = searchParams.get('status')
      const page = Number(searchParams.get('page'))
      const size = Number(searchParams.get('size'))
      const filtered = candidates.filter(
        ({ investigated }) => status === null || investigated === (status === 'DONE'),
      )
      const totalPages = Math.ceil(filtered.length / size)
      return HttpResponse.json({
        content: filtered.slice(page * size, (page + 1) * size),
        page,
        size,
        totalElements: filtered.length,
        totalPages,
        hasNext: page + 1 < totalPages,
      })
    }),
  )
  return requests
}

function renderAt(path: string, client = createTestQueryClient()) {
  const router = createMemoryRouter(
    [
      { path: ROUTES.investigatorCandidates, element: <InvestigatorCandidateListPage /> },
      { path: ROUTES.investigatorCandidateDetail, element: <p>후보 상세</p> },
    ],
    { initialEntries: [path] },
  )
  render(<RouterProvider router={router} />, { wrapper: createQueryWrapper(client) })
  return router
}

function candidateNumbers() {
  return within(screen.getByRole('table'))
    .getAllByRole('link')
    .map((link) => link.textContent.match(/#(\d+)/)?.[1])
}

it('전달받은 후보의 제품, 점수, 전달일, 조사 상태를 서버 순서대로 보여 준다', async () => {
  const requests = mockCandidates()
  renderAt(ROUTES.investigatorCandidates)

  expect(await screen.findByRole('link', { name: '제품 14#14, 완료' })).toBeInTheDocument()
  expect(candidateNumbers()).toEqual(['14', '13', '12', '11', '10', '9', '8', '7', '6', '5', '4'])
  expect(requests).toEqual(['?page=0&size=11'])

  const [, done, inProgress] = screen.getAllByRole('row')
  expect(done).toHaveTextContent(/완료\s*94\s*2026\.11\.14/)
  expect(inProgress).toHaveTextContent(/진행 중\s*93\s*2026\.11\.13/)
})

it('조사 상태 탭을 누르면 그 상태로 다시 조회하고 주소에 탭이 남는다', async () => {
  const requests = mockCandidates()
  const router = renderAt(`${ROUTES.investigatorCandidates}?page=2`)
  await screen.findByRole('link', { name: '제품 3#3, 진행 중' })

  fireEvent.click(screen.getByRole('button', { name: '완료' }))

  // 새 목록이 오기 전에 다른 상태의 후보를 보여 주지 않는다.
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
  expect(await screen.findByRole('link', { name: '제품 14#14, 완료' })).toBeInTheDocument()
  expect(candidateNumbers()).toEqual(['14', '12', '10', '8', '6', '4', '2'])
  expect(screen.getByRole('button', { name: '완료' })).toHaveAttribute('aria-pressed', 'true')
  expect(router.state.location.search).toBe('?page=1&tab=DONE')
  expect(requests.at(-1)).toBe('?status=DONE&page=0&size=11')
})

it('행을 누르면 후보 상세로 이동하고 보던 목록 주소를 넘긴다', async () => {
  mockCandidates()
  const router = renderAt(`${ROUTES.investigatorCandidates}?tab=IN_PROGRESS`)

  fireEvent.click(await screen.findByRole('link', { name: '제품 11#11, 진행 중' }))

  expect(await screen.findByText('후보 상세')).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/investigator/candidates/11')
  expect(router.state.location.state).toEqual({
    from: '/investigator/candidates?tab=IN_PROGRESS',
  })
})

it('다음 페이지를 열고, 새 목록이 올 때까지 이전 목록을 누를 수 없게 둔다', async () => {
  mockCandidates()
  renderAt(ROUTES.investigatorCandidates)
  await screen.findByRole('table')

  fireEvent.click(screen.getByRole('button', { name: '다음 페이지' }))

  expect(screen.getByRole('table').parentElement).toHaveAttribute('inert')
  expect(await screen.findByRole('link', { name: '제품 3#3, 진행 중' })).toBeInTheDocument()
  expect(candidateNumbers()).toEqual(['3', '2', '1'])
  expect(screen.getByRole('table').parentElement).not.toHaveAttribute('inert')
})

it('마지막 페이지보다 큰 page로 들어오면 마지막 페이지로 바꾼다', async () => {
  mockCandidates()
  const router = renderAt(`${ROUTES.investigatorCandidates}?page=999`)

  expect(await screen.findByRole('link', { name: '제품 3#3, 진행 중' })).toBeInTheDocument()
  expect(router.state.location.search).toBe('?page=2')
})

it('page를 보정한 뒤 뒤로 가면 이전 화면으로 돌아간다', async () => {
  mockCandidates()
  const router = renderAt(ROUTES.investigatorCandidateDetail.replace(':candidateId', '14'))
  await act(() => router.navigate(`${ROUTES.investigatorCandidates}?page=999`))
  await screen.findByRole('link', { name: '제품 3#3, 진행 중' })
  expect(router.state.location.search).toBe('?page=2')

  await act(() => router.navigate(-1))

  expect(screen.getByText('후보 상세')).toBeInTheDocument()
})

it('목록이 늘어난 뒤 새 페이지를 열면 이전 전체 페이지 수로 보정하지 않는다', async () => {
  mockCandidates()
  const router = renderAt(ROUTES.investigatorCandidates)
  await screen.findByRole('table')

  const added = CANDIDATES.map((candidate) => ({
    ...candidate,
    candidateId: candidate.candidateId + 14,
  }))
  mockCandidates([...added, ...CANDIDATES])
  await act(() => router.navigate(`${ROUTES.investigatorCandidates}?page=3`))

  expect(await screen.findByRole('link', { name: '제품 1#1, 진행 중' })).toBeInTheDocument()
  expect(router.state.location.search).toBe('?page=3')
})

it('만료된 캐시에 남은 전체 페이지 수로 보정하지 않는다', async () => {
  mockCandidates()
  const client = createTestQueryClient()
  const router = renderAt(`${ROUTES.investigatorCandidates}?page=3`, client)
  await screen.findByRole('link', { name: '제품 3#3, 진행 중' })
  expect(router.state.location.search).toBe('?page=2')

  const added = CANDIDATES.map((candidate) => ({
    ...candidate,
    candidateId: candidate.candidateId + 14,
  }))
  mockCandidates([...added, ...CANDIDATES])
  await client.invalidateQueries({ refetchType: 'none' })
  await act(() => router.navigate(`${ROUTES.investigatorCandidates}?page=3`))

  expect(await screen.findByRole('link', { name: '제품 1#1, 진행 중' })).toBeInTheDocument()
  expect(router.state.location.search).toBe('?page=3')
})

it('오프라인에서 새 페이지를 열면 이전 목록의 전체 페이지 수로 보정하지 않는다', async () => {
  mockCandidates()
  const router = renderAt(ROUTES.investigatorCandidates)
  await screen.findByRole('table')

  onlineManager.setOnline(false)
  onTestFinished(() => onlineManager.setOnline(true))
  await act(() => router.navigate(`${ROUTES.investigatorCandidates}?page=3`))

  expect(router.state.location.search).toBe('?page=3')
})

it.each([
  {
    name: '재조회에 실패하면',
    block: () =>
      server.use(
        http.get(API_PATH, () =>
          HttpResponse.json(
            { code: 'FORBIDDEN', message: '접근 권한이 없습니다.', errors: [], traceId: 't-1' },
            { status: 403 },
          ),
        ),
      ),
    title: '조사 후보를 불러오지 못했습니다',
  },
  {
    name: '오프라인이라 재조회가 멈추면',
    block: () => onlineManager.setOnline(false),
    title: '조사 후보를 불러오는 중입니다',
  },
])('$name 만료된 캐시의 전체 페이지 수로 보정하지 않는다', async ({ block, title }) => {
  onTestFinished(() => onlineManager.setOnline(true))
  mockCandidates()
  const client = createTestQueryClient()
  const router = renderAt(`${ROUTES.investigatorCandidates}?page=3`, client)
  await screen.findByRole('link', { name: '제품 3#3, 진행 중' })
  expect(router.state.location.search).toBe('?page=2')

  await client.invalidateQueries({ refetchType: 'none' })
  block()
  await act(() => router.navigate(`${ROUTES.investigatorCandidates}?page=3`))

  expect(await screen.findByText(title)).toBeInTheDocument()
  expect(router.state.location.search).toBe('?page=3')
})

it.each([
  ['', '전달받은 후보 없음'],
  ['?tab=IN_PROGRESS', '진행 중인 후보 없음'],
  ['?tab=DONE', '완료한 후보 없음'],
])('후보가 없으면 탭에 맞는 안내를 보여 준다 (%s)', async (search, title) => {
  mockCandidates([])
  renderAt(`${ROUTES.investigatorCandidates}${search}`)

  expect(await screen.findByText(title)).toBeInTheDocument()
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
})

it('조회에 실패하면 서버 문구를 보여 주고 다시 시도로 목록을 불러온다', async () => {
  server.use(
    http.get(API_PATH, () =>
      HttpResponse.json(
        { code: 'FORBIDDEN', message: '접근 권한이 없습니다.', errors: [], traceId: 't-1' },
        { status: 403 },
      ),
    ),
  )
  renderAt(ROUTES.investigatorCandidates)

  expect(await screen.findByRole('alert')).toHaveTextContent('접근 권한이 없습니다.')
  expect(screen.queryByText('전달받은 후보 없음')).not.toBeInTheDocument()

  mockCandidates()
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }))
  expect(await screen.findByRole('link', { name: '제품 14#14, 완료' })).toBeInTheDocument()
})
