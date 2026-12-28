import { fireEvent, render, screen } from '@testing-library/react'

import { CandidateListContent } from '@/features/review/components/CandidateListContent'

const baseProps = {
  candidates: [],
  emptyTitle: '검토할 탐지 후보가 없습니다',
  page: 1,
  totalPages: 0,
  onPageChange: () => undefined,
}

it('후보가 없으면 안내와 새로고침을 보여 준다', () => {
  const onRetry = vi.fn()
  render(<CandidateListContent {...baseProps} isError={false} onRetry={onRetry} />)

  expect(screen.getByRole('status')).toHaveTextContent('검토할 탐지 후보가 없습니다')
  fireEvent.click(screen.getByRole('button', { name: '새로고침' }))
  expect(onRetry).toHaveBeenCalledOnce()
})

it('조회에 실패하면 빈 목록과 구분해 오류와 다시 시도를 보여 준다', () => {
  const onRetry = vi.fn()
  render(<CandidateListContent {...baseProps} isError onRetry={onRetry} />)

  expect(screen.getByRole('alert')).toHaveTextContent('후보 목록을 불러오지 못했습니다')
  expect(screen.queryByText('검토할 탐지 후보가 없습니다')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }))
  expect(onRetry).toHaveBeenCalledOnce()
})
