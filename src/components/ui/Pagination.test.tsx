import { fireEvent, render, screen } from '@testing-library/react'

import { Pagination } from '@/components/ui/Pagination'

function pageNumbers() {
  return screen
    .getAllByRole('button')
    .map((button) => button.textContent)
    .filter((text) => text !== '')
}

it.each([
  { page: 1, totalPages: 2, expected: ['1', '2'] },
  { page: 5, totalPages: 100, expected: ['1', '2', '3', '4', '5'] },
  { page: 6, totalPages: 100, expected: ['6', '7', '8', '9', '10'] },
  { page: 12, totalPages: 12, expected: ['11', '12'] },
])(
  '$totalPages페이지 중 $page페이지면 그 묶음의 번호만 보여 준다',
  ({ page, totalPages, expected }) => {
    render(<Pagination page={page} totalPages={totalPages} onChange={vi.fn()} />)

    expect(pageNumbers()).toEqual(expected)
    expect(screen.getByRole('button', { name: String(page) })).toHaveAttribute(
      'aria-current',
      'page',
    )
  },
)

it('묶음 끝에서 다음을 누르면 다음 묶음의 첫 페이지로 간다', () => {
  const onChange = vi.fn()
  render(<Pagination page={5} totalPages={12} onChange={onChange} />)

  fireEvent.click(screen.getByRole('button', { name: '다음 페이지' }))

  expect(onChange).toHaveBeenCalledWith(6)
})
