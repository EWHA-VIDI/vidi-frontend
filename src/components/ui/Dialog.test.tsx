import { render, screen } from '@testing-library/react'

import { Dialog } from '@/components/ui/Dialog'

it('열리면 첫 버튼에 포커스를 준다', () => {
  render(
    <Dialog
      open
      title="확인"
      onClose={vi.fn()}
      actions={
        <>
          <button type="button">취소</button>
          <button type="button">전달</button>
        </>
      }
    />,
  )

  expect(screen.getByRole('button', { name: '취소' })).toHaveFocus()
})

it('data-initial-focus를 단 버튼이 있으면 순서와 관계없이 그 버튼에 포커스를 준다', () => {
  render(
    <Dialog
      open
      title="작성 중인 조사 결과"
      onClose={vi.fn()}
      actions={
        <>
          <button type="button">나가기</button>
          <button type="button" data-initial-focus>
            계속 작성하기
          </button>
        </>
      }
    />,
  )

  expect(screen.getByRole('button', { name: '계속 작성하기' })).toHaveFocus()
})
