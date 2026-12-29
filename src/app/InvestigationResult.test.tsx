import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import type {
  InvestigationCandidateDetail,
  MyInvestigation,
} from '@/features/investigation/types/investigation'
import { InvestigatorCandidateDetailPage } from '@/pages/InvestigatorCandidateDetailPage'
import { useAuthStore } from '@/stores/authStore'
import { useInvestigationDraftStore } from '@/stores/investigationDraftStore'
import { server } from '@/test/mocks/server'
import { createQueryWrapper } from '@/test/queryClient'

const DETAIL_PATH = '*/api/investigator/candidates/:candidateId'
const SAVE_PATH = `${DETAIL_PATH}/investigation`
const FEEDBACK_PATH = `${DETAIL_PATH}/feedbacks`

const REQUIRED = '판단 결과와 판단 근거를 모두 입력해야 저장할 수 있습니다.'
const SAVED: MyInvestigation = {
  result: 'SUSPECTED',
  reason: '같은 문장 반복',
  savedAt: '2026-11-06T01:12:00Z',
}

const CANDIDATE: InvestigationCandidateDetail = {
  candidateId: 12,
  productId: 3,
  productName: '루미에 앰플 세럼',
  score: 92,
  forwardedAt: '2026-11-05T05:30:00Z',
  forwardedBy: '서지안',
  adminMemo: '시간 신호 확인 요망',
  sameProductClusters: [{ candidateId: 16 }],
  signals: {
    account: { score: 81, evidences: [] },
    sentence: { score: 84, evidences: [] },
    time: { score: 66, evidences: [] },
  },
  graph: { videos: [], moreVideoCount: 0 },
  investigation: null,
}

function mockCandidate(investigation: MyInvestigation | null = null) {
  server.use(
    http.get(DETAIL_PATH, ({ params }) =>
      HttpResponse.json({
        ...CANDIDATE,
        candidateId: Number(params.candidateId),
        investigation: params.candidateId === '12' ? investigation : null,
      }),
    ),
  )
}

/** 저장 요청을 기록하고, 보낸 값을 그대로 저장한 것으로 응답한다. */
function mockSave() {
  const bodies: unknown[] = []
  server.use(
    http.put(SAVE_PATH, async ({ request }) => {
      const body = (await request.json()) as Record<string, unknown>
      bodies.push(body)
      return HttpResponse.json({ candidateId: 12, ...body, savedAt: '2026-11-07T03:00:00Z' })
    }),
  )
  return bodies
}

function errorResponse(status: number, code: string, message: string, errors: object[] = []) {
  return HttpResponse.json({ code, message, errors, traceId: 't-1' }, { status })
}

function mockSaveError(...args: Parameters<typeof errorResponse>) {
  server.use(http.put(SAVE_PATH, () => errorResponse(...args)))
}

async function renderPage() {
  const router = createMemoryRouter(
    [
      { path: ROUTES.investigatorCandidates, element: <p>후보 목록</p> },
      { path: ROUTES.investigatorCandidateDetail, element: <InvestigatorCandidateDetailPage /> },
      { path: ROUTES.login, element: <p>로그인 화면</p> },
    ],
    { initialEntries: ['/investigator/candidates/12'] },
  )
  render(<RouterProvider router={router} />, { wrapper: createQueryWrapper() })
  await screen.findByRole('region', { name: '조사 결과' })
  return router
}

const reasonInput = () => screen.getByRole('textbox', { name: '판단 근거' })
const verdict = (name: string) => screen.getByRole('radio', { name })
const saveButton = () => screen.getByRole('button', { name: '조사 결과 저장' })

async function fill(name: string, reason: string) {
  await userEvent.click(verdict(name))
  await userEvent.clear(reasonInput())
  await userEvent.type(reasonInput(), reason)
}

beforeEach(() => act(() => useAuthStore.getState().setSession('token', 'INVESTIGATOR')))
afterEach(() => act(() => useAuthStore.getState().clearSession()))

describe('조사 결과 저장', () => {
  it('판단 결과와 근거를 저장하면 저장한 결과를 보여 준다', async () => {
    mockCandidate()
    const bodies = mockSave()
    await renderPage()

    await fill('광고 아님', '  일반 후기로 보임  ')
    await userEvent.click(saveButton())

    expect(await screen.findByRole('button', { name: '수정' })).toBeInTheDocument()
    expect(bodies).toEqual([{ result: 'NOT_AD', reason: '일반 후기로 보임' }])
    const card = screen.getByRole('region', { name: '조사 결과' })
    expect(card).toHaveTextContent('광고 아님')
    expect(card).toHaveTextContent('일반 후기로 보임')
    expect(card).toHaveTextContent('저장 2026.11.07 12:00')
  })

  it('저장한 결과를 수정해 다시 저장해도 저장된 상태를 유지한다', async () => {
    mockCandidate(SAVED)
    const bodies = mockSave()
    await renderPage()

    await userEvent.click(screen.getByRole('button', { name: '수정' }))
    expect(verdict('광고 의심')).toBeChecked()
    expect(reasonInput()).toHaveValue('같은 문장 반복')
    await fill('보류', '추가 확인 필요')
    await userEvent.click(saveButton())

    expect(await screen.findByRole('button', { name: '수정' })).toBeInTheDocument()
    expect(bodies).toEqual([{ result: 'HOLD', reason: '추가 확인 필요' }])
    expect(screen.getByRole('region', { name: '조사 결과' })).toHaveTextContent('추가 확인 필요')
  })

  it.each([
    ['아무것도 입력하지 않으면', async () => {}],
    ['판단 결과만 고르면', () => userEvent.click(verdict('보류'))],
    ['판단 근거만 쓰면', () => userEvent.type(reasonInput(), '근거')],
    [
      '판단 근거가 공백이면',
      async () => {
        await userEvent.click(verdict('보류'))
        await userEvent.type(reasonInput(), '   ')
      },
    ],
  ])('%s 저장하지 않고 한 번만 안내한다', async (_name, input) => {
    mockCandidate()
    const bodies = mockSave()
    await renderPage()

    await input()
    await userEvent.click(saveButton())

    expect(await screen.findAllByText(REQUIRED)).toHaveLength(1)
    expect(bodies).toEqual([])
  })

  it('판단 근거가 1000자를 넘으면 저장하지 않는다', async () => {
    mockCandidate()
    const bodies = mockSave()
    await renderPage()

    await userEvent.click(verdict('보류'))
    await userEvent.click(reasonInput())
    await userEvent.paste('가'.repeat(1001))
    await userEvent.click(saveButton())

    expect(
      await screen.findByText('판단 근거는 1000자까지 입력할 수 있습니다.'),
    ).toBeInTheDocument()
    expect(bodies).toEqual([])
  })

  it('저장에 실패하면 입력을 남기고 확인창에서 다시 저장한다', async () => {
    mockCandidate()
    mockSaveError(500, 'INTERNAL_ERROR', '서버 내부 오류가 발생했습니다.')
    await renderPage()

    await fill('광고 의심', '반복 문장')
    await userEvent.click(saveButton())
    const dialog = await screen.findByRole('alertdialog', {
      name: '조사 결과를 저장하지 못했습니다',
    })
    expect(reasonInput()).toHaveValue('반복 문장')

    const bodies = mockSave()
    await userEvent.click(within(dialog).getByRole('button', { name: '다시 저장' }))

    expect(await screen.findByRole('button', { name: '수정' })).toBeInTheDocument()
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(bodies).toEqual([{ result: 'SUSPECTED', reason: '반복 문장' }])
  })

  it('업무 에러면 확인창에 서버가 보낸 이유를 보여 준다', async () => {
    mockCandidate()
    mockSaveError(404, 'NOT_FOUND', '요청한 리소스를 찾을 수 없습니다.')
    await renderPage()

    await fill('광고 의심', '반복 문장')
    await userEvent.click(saveButton())

    expect(await screen.findByRole('alertdialog')).toHaveTextContent(
      '요청한 리소스를 찾을 수 없습니다.',
    )
  })

  it('서버가 입력값을 거부하면 확인창 대신 입력 아래에 이유를 보여 준다', async () => {
    mockCandidate()
    mockSaveError(400, 'INVALID_INPUT', '입력값이 올바르지 않습니다.', [
      { field: 'reason', reason: '판단 근거가 너무 깁니다.' },
    ])
    await renderPage()

    await fill('광고 의심', '반복 문장')
    await userEvent.click(saveButton())

    expect(await screen.findByText('판단 근거가 너무 깁니다.')).toBeInTheDocument()
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })
})

describe('작성 중 이탈', () => {
  const leaveTitle = { name: '작성 중인 조사 결과' }
  const clickBack = () => userEvent.click(screen.getByRole('link', { name: '조사 후보' }))

  it('입력이 없으면 바로 이동한다', async () => {
    mockCandidate()
    await renderPage()

    await clickBack()

    expect(await screen.findByText('후보 목록')).toBeInTheDocument()
  })

  it('입력이 있으면 확인하고, 계속 작성하기는 입력을 남기고 나가기는 이동한다', async () => {
    mockCandidate()
    const router = await renderPage()
    await userEvent.type(reasonInput(), '작성 중')

    await clickBack()
    await userEvent.click(
      within(await screen.findByRole('alertdialog', leaveTitle)).getByRole('button', {
        name: '계속 작성하기',
      }),
    )
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/investigator/candidates/12')
    expect(reasonInput()).toHaveValue('작성 중')

    await clickBack()
    await userEvent.click(await screen.findByRole('button', { name: '나가기' }))
    expect(await screen.findByText('후보 목록')).toBeInTheDocument()

    // 저장을 시도하지 않은 내용은 돌아와도 남아 있지 않다.
    await act(() => router.navigate('/investigator/candidates/12'))
    expect(await screen.findByRole('textbox', { name: '판단 근거' })).toHaveValue('')
  })

  it('같은 제품의 다른 군집으로 옮겨도 확인하고, 옮긴 화면은 빈 폼이다', async () => {
    mockCandidate()
    await renderPage()
    await userEvent.type(reasonInput(), '12번 근거')

    await userEvent.click(screen.getByRole('link', { name: '#16' }))
    await userEvent.click(await screen.findByRole('button', { name: '나가기' }))

    await screen.findByRole('heading', { name: '루미에 앰플 세럼 군집 #16' })
    expect(reasonInput()).toHaveValue('')
  })

  it('저장한 뒤에는 확인 없이 이동한다', async () => {
    mockCandidate()
    mockSave()
    await renderPage()
    await fill('보류', '확인 필요')
    await userEvent.click(saveButton())
    await screen.findByRole('button', { name: '수정' })

    await clickBack()

    expect(await screen.findByText('후보 목록')).toBeInTheDocument()
  })

  it('수정을 취소하면 확인한 뒤 저장된 결과로 돌아간다', async () => {
    mockCandidate(SAVED)
    await renderPage()
    await userEvent.click(screen.getByRole('button', { name: '수정' }))
    await userEvent.type(reasonInput(), ' 추가')

    await userEvent.click(screen.getByRole('button', { name: '취소' }))
    await userEvent.click(await screen.findByRole('button', { name: '나가기' }))

    expect(await screen.findByRole('button', { name: '수정' })).toBeInTheDocument()
    expect(screen.getByText('같은 문장 반복')).toBeInTheDocument()
  })

  it('저장에 실패한 내용은 나갔다가 돌아오면 고친 것까지 불러오고, 로그아웃하면 지운다', async () => {
    mockCandidate()
    mockSaveError(500, 'INTERNAL_ERROR', '서버 내부 오류가 발생했습니다.')
    const router = await renderPage()
    await fill('광고 의심', '반복 문장')
    await userEvent.click(saveButton())
    await userEvent.click(await screen.findByRole('button', { name: '계속 작성하기' }))
    await userEvent.type(reasonInput(), ' 12건')

    await clickBack()
    await userEvent.click(await screen.findByRole('button', { name: '나가기' }))
    await screen.findByText('후보 목록')
    await act(() => router.navigate('/investigator/candidates/12'))

    expect(await screen.findByRole('textbox', { name: '판단 근거' })).toHaveValue('반복 문장 12건')
    expect(verdict('광고 의심')).toBeChecked()
    expect(screen.getByText(/저장하지 못한 작성 내용을 그대로 불러왔습니다/)).toBeInTheDocument()

    act(() => useAuthStore.getState().clearSession())
    expect(useInvestigationDraftStore.getState().drafts).toEqual({})
  })

  it('로그아웃하면 작성 중이어도 로그인 화면으로 간다', async () => {
    mockCandidate()
    const router = await renderPage()
    await userEvent.type(reasonInput(), '작성 중')

    await act(async () => {
      useAuthStore.getState().clearSession()
      await router.navigate(ROUTES.login)
    })

    expect(await screen.findByText('로그인 화면')).toBeInTheDocument()
  })
})

describe('관리자에게 의견 보내기', () => {
  const input = () => screen.getByRole('textbox', { name: '관리자에게 의견 보내기' })

  it('의견을 보내면 입력을 비우고 보냈다고 안내한다', async () => {
    mockCandidate()
    const requests: unknown[] = []
    server.use(
      http.post(FEEDBACK_PATH, async ({ request, params }) => {
        requests.push([params.candidateId, await request.json()])
        return HttpResponse.json({ feedbackId: 1 }, { status: 201 })
      }),
    )
    await renderPage()

    await userEvent.type(input(), ' 근거 찾기 어려움 ')
    await userEvent.click(screen.getByRole('button', { name: '의견 보내기' }))

    expect(await screen.findByText('의견을 보냈습니다.')).toBeInTheDocument()
    expect(input()).toHaveValue('')
    expect(requests).toEqual([['12', { message: '근거 찾기 어려움' }]])
  })

  it('빈 의견은 보내지 않는다', async () => {
    mockCandidate()
    await renderPage()

    await userEvent.click(screen.getByRole('button', { name: '의견 보내기' }))

    expect(await screen.findByText('의견을 입력해 주세요.')).toBeInTheDocument()
  })

  it('보내지 못하면 입력을 남기고 다시 보내기로 바꾼다', async () => {
    mockCandidate()
    server.use(
      http.post(FEEDBACK_PATH, () =>
        errorResponse(500, 'INTERNAL_ERROR', '서버 내부 오류가 발생했습니다.'),
      ),
    )
    await renderPage()

    await userEvent.type(input(), '근거 찾기 어려움')
    await userEvent.click(screen.getByRole('button', { name: '의견 보내기' }))

    expect(
      await screen.findByText('의견을 보내지 못했습니다. 작성한 내용은 그대로 남아 있습니다.'),
    ).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('button', { name: '다시 보내기' })).toBeEnabled())
    expect(input()).toHaveValue('근거 찾기 어려움')
  })
})
