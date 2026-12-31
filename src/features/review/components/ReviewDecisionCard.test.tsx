import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'

import { ReviewDecisionCard } from '@/features/review/components/ReviewDecisionCard'
import { ApiRequestError } from '@/lib/apiError'

function renderCard(onSubmit: () => Promise<void>) {
  render(
    <MemoryRouter>
      <ReviewDecisionCard candidateLabel="루미에 앰플 세럼 군집 #15" onSubmit={onSubmit} />
    </MemoryRouter>,
  )
  fireEvent.change(screen.getByRole('textbox', { name: /검토 의견/ }), {
    target: { value: '  계정 반복 패턴  ' },
  })
}

it('확정하면 앞뒤 공백을 뺀 의견으로 한 번만 보낸다', async () => {
  const onSubmit = vi.fn(() => Promise.resolve())
  renderCard(onSubmit)

  fireEvent.click(screen.getByRole('button', { name: '조사관에게 전달' }))
  const confirm = within(await screen.findByRole('alertdialog')).getByRole('button', {
    name: '전달',
  })
  fireEvent.click(confirm)
  fireEvent.click(confirm)

  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledOnce())
  expect(onSubmit).toHaveBeenCalledWith('FORWARD', '계정 반복 패턴')
})

it('다른 관리자가 먼저 처리했으면(409) 충돌 안내와 이동 버튼을 보여 준다', async () => {
  renderCard(() => Promise.reject(new ApiRequestError('conflict', { status: 409 })))

  fireEvent.click(screen.getByRole('button', { name: '제외' }))
  fireEvent.click(
    within(await screen.findByRole('alertdialog')).getByRole('button', { name: '제외' }),
  )

  const dialog = await screen.findByRole('alertdialog', { name: '이미 처리된 후보입니다' })
  expect(within(dialog).getByRole('link', { name: '탐지 후보로' })).toHaveAttribute(
    'href',
    '/admin/candidates',
  )
  expect(within(dialog).getByRole('link', { name: '검토 이력 보기' })).toHaveAttribute(
    'href',
    '/admin/reviews',
  )
})

it('Esc를 누르면 확인창이 닫힌다', async () => {
  renderCard(() => Promise.resolve())

  fireEvent.click(screen.getByRole('button', { name: '조사관에게 전달' }))
  const dialog = await screen.findByRole('alertdialog')
  // Esc 처리는 포커스 이동과 같은 effect에서 등록되므로, 포커스가 옮겨진 뒤에 누른다.
  await waitFor(() => expect(within(dialog).getByRole('button', { name: '취소' })).toHaveFocus())
  fireEvent.keyDown(document, { key: 'Escape' })

  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
})

it('확인창을 연 뒤 의견을 바꿔도 검증한 의견을 보낸다', async () => {
  const onSubmit = vi.fn(() => Promise.resolve())
  renderCard(onSubmit)

  fireEvent.click(screen.getByRole('button', { name: '조사관에게 전달' }))
  const dialog = await screen.findByRole('alertdialog')
  fireEvent.change(screen.getByRole('textbox', { name: /검토 의견/ }), {
    target: { value: '   ' },
  })
  fireEvent.click(within(dialog).getByRole('button', { name: '전달' }))

  await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledWith('FORWARD', '계정 반복 패턴'))
})

it('충돌 안내를 닫아도 다시 전달하거나 제외할 수 없다', async () => {
  renderCard(() => Promise.reject(new ApiRequestError('conflict', { status: 409 })))

  fireEvent.click(screen.getByRole('button', { name: '조사관에게 전달' }))
  fireEvent.click(
    within(await screen.findByRole('alertdialog')).getByRole('button', { name: '전달' }),
  )
  await screen.findByRole('alertdialog', { name: '이미 처리된 후보입니다' })
  await waitFor(() => expect(screen.getByRole('link', { name: '탐지 후보로' })).toHaveFocus())
  fireEvent.keyDown(document, { key: 'Escape' })

  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
  expect(screen.getByRole('heading', { name: '1차 검토' })).toHaveFocus()
  expect(screen.getByRole('button', { name: '조사관에게 전달' })).toBeDisabled()
  expect(screen.getByRole('button', { name: '제외' })).toBeDisabled()
})

it('확인창에서 Tab은 확인창 안에서만 돈다', async () => {
  renderCard(() => Promise.resolve())

  fireEvent.click(screen.getByRole('button', { name: '조사관에게 전달' }))
  const dialog = await screen.findByRole('alertdialog')
  const [cancel, confirm] = within(dialog).getAllByRole('button')
  await waitFor(() => expect(cancel).toHaveFocus())

  fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
  expect(confirm).toHaveFocus()
  fireEvent.keyDown(document, { key: 'Tab' })
  expect(cancel).toHaveFocus()
})

it('보내는 중에도, 실패한 뒤에도 포커스가 확인창 밖으로 나가지 않는다', async () => {
  const user = userEvent.setup()
  let fail: (error: Error) => void = () => undefined
  renderCard(() => new Promise((_, reject) => (fail = reject)))

  await user.click(screen.getByRole('button', { name: '조사관에게 전달' }))
  const dialog = await screen.findByRole('alertdialog')
  const confirm = within(dialog).getByRole('button', { name: '전달' })
  await user.click(confirm)

  await waitFor(() => expect(confirm).toBeDisabled())
  expect(dialog).toHaveFocus()
  await user.tab()
  expect(dialog).toHaveFocus()

  fail(new ApiRequestError('서버 오류', { status: 500 }))
  await waitFor(() => expect(confirm).toBeEnabled())
  await user.tab({ shift: true })
  expect(confirm).toHaveFocus()
})

it('맞는 칸이 없는 검증 오류는 확인창에 이유를 보여 준다', async () => {
  const data = {
    code: 'INVALID_INPUT',
    message: '입력값이 올바르지 않습니다.',
    errors: [{ field: '', reason: '검토할 수 없는 후보입니다.' }],
    traceId: null,
  }
  renderCard(() => Promise.reject(new ApiRequestError(data.message, { status: 400, data })))
  expect(screen.getByRole('textbox', { name: /검토 의견/ })).toBeRequired()

  fireEvent.click(screen.getByRole('button', { name: '조사관에게 전달' }))
  fireEvent.click(
    within(await screen.findByRole('alertdialog')).getByRole('button', { name: '전달' }),
  )

  expect(await screen.findByRole('alert')).toHaveTextContent('검토할 수 없는 후보입니다.')
})

it('409가 아닌 오류로 실패하면 확인창에 이유를 보여 주고, 다시 눌러 보낼 수 있다', async () => {
  const onSubmit = vi
    .fn<() => Promise<void>>()
    .mockRejectedValueOnce(new ApiRequestError('접근 권한이 없습니다.', { status: 403 }))
    .mockResolvedValueOnce()
  renderCard(onSubmit)

  fireEvent.click(screen.getByRole('button', { name: '조사관에게 전달' }))
  const dialog = await screen.findByRole('alertdialog')
  fireEvent.click(within(dialog).getByRole('button', { name: '전달' }))

  expect(await within(dialog).findByRole('alert')).toHaveTextContent('접근 권한이 없습니다.')

  fireEvent.click(within(dialog).getByRole('button', { name: '전달' }))
  await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2))
  await waitFor(() => expect(within(dialog).queryByRole('alert')).not.toBeInTheDocument())
})

it('실패한 확인창을 닫았다가 다시 열면 이전 실패 안내가 남지 않는다', async () => {
  renderCard(() => Promise.reject(new ApiRequestError('서버 오류', { status: 500 })))

  fireEvent.click(screen.getByRole('button', { name: '조사관에게 전달' }))
  fireEvent.click(
    within(await screen.findByRole('alertdialog')).getByRole('button', { name: '전달' }),
  )
  expect(await screen.findByText('서버 오류')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: '취소' }))
  fireEvent.click(screen.getByRole('button', { name: '제외' }))
  await screen.findByRole('alertdialog')

  expect(screen.queryByText('서버 오류')).not.toBeInTheDocument()
})

it('서버가 의견 칸을 거절하면 확인창을 닫고 칸 아래에 이유를 보여 준다', async () => {
  const data = {
    code: 'INVALID_INPUT',
    message: '입력값이 올바르지 않습니다.',
    errors: [
      { field: 'comment', reason: '의견이 너무 깁니다.' },
      { field: '', reason: '검토할 수 없는 후보입니다.' },
    ],
    traceId: null,
  }
  renderCard(() => Promise.reject(new ApiRequestError(data.message, { status: 400, data })))

  fireEvent.click(screen.getByRole('button', { name: '조사관에게 전달' }))
  fireEvent.click(
    within(await screen.findByRole('alertdialog')).getByRole('button', { name: '전달' }),
  )

  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
  expect(screen.getByRole('textbox', { name: /검토 의견/ })).toHaveAccessibleDescription(
    '의견이 너무 깁니다. 검토할 수 없는 후보입니다.',
  )
})
