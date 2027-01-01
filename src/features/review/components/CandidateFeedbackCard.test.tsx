import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import { CandidateFeedbackCard } from '@/features/review/components/CandidateFeedbackCard'

it('피드백이 많아도 최신 3건만 보여 준다', () => {
  const feedbacks = [1, 2, 3, 4].map((day) => ({
    id: day,
    message: `의견 ${day}`,
    authorName: '한도윤',
    createdAt: `2026-11-0${day}T10:00:00+09:00`,
  }))
  render(
    <MemoryRouter>
      <CandidateFeedbackCard candidateId={12} feedbacks={feedbacks} />
    </MemoryRouter>,
  )

  expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
    '의견 42026.11.04',
    '의견 32026.11.03',
    '의견 22026.11.02',
  ])
})
