import { Link } from 'react-router-dom'

import { buttonClass } from '@/components/ui/buttonClass'
import { ROUTES } from '@/constants/routes'
import type { CandidateFeedback } from '@/features/review/types/review'
import { formatKoreanDate } from '@/lib/date'

type CandidateFeedbackCardProps = {
  candidateId: number
  feedbacks: readonly CandidateFeedback[]
}

const MAX_FEEDBACKS = 3

export function CandidateFeedbackCard({ candidateId, feedbacks }: CandidateFeedbackCardProps) {
  const latest = feedbacks.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-surface px-5.5 pt-5 pb-5.5">
      <div className="flex items-center justify-between">
        <h2 className="text-body font-semibold text-ink-900">피드백</h2>
        <Link
          to={`${ROUTES.adminFeedback}?candidateId=${candidateId}`}
          className={buttonClass({ variant: 'secondary' })}
        >
          피드백 보기
        </Link>
      </div>
      {latest.length === 0 ? (
        <p className="text-body text-ink-500">아직 받은 피드백이 없습니다.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {latest.slice(0, MAX_FEEDBACKS).map((feedback) => (
            <li key={feedback.id} className="flex gap-4 text-body text-ink-700">
              <p className="min-w-0 flex-1 truncate">{feedback.message}</p>
              <span className="w-22.5 shrink-0">{feedback.authorName}</span>
              <span className="w-25 shrink-0">{formatKoreanDate(feedback.createdAt)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
