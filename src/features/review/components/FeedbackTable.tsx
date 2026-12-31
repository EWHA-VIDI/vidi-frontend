import { ChevronRight } from 'lucide-react'
import { generatePath, Link, useLocation } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import type { FeedbackItem } from '@/features/review/types/review'
import { formatKoreanDate } from '@/lib/date'

type FeedbackTableProps = {
  feedbacks: readonly FeedbackItem[]
}

/** 조사관이 보낸 의견 원문만 보여 준다. 조사관의 판단 결과와 근거는 관리자에게 공개하지 않는다. */
export function FeedbackTable({ feedbacks }: FeedbackTableProps) {
  const location = useLocation()
  const from = `${location.pathname}${location.search}`

  return (
    <table className="w-full table-fixed border-collapse text-left">
      <thead>
        <tr className="h-[45px] border-b border-line text-body leading-[19px] text-ink-500">
          <th scope="col" className="py-3 font-normal">
            받은 의견
          </th>
          <th scope="col" className="w-22.5 py-3 font-normal">
            조사관
          </th>
          <th scope="col" className="w-35 py-3 font-normal">
            받은 날
          </th>
          <th scope="col" className="w-10 py-3">
            <span className="sr-only">상세</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {feedbacks.map((feedback) => (
          <tr
            key={feedback.id}
            className="relative border-b border-line text-body leading-[19px] hover:bg-subtle"
          >
            <td className="py-4.5 pr-6">
              <Link
                to={generatePath(ROUTES.adminCandidateDetail, {
                  candidateId: String(feedback.candidateId),
                })}
                state={{ from }}
                className="flex flex-col gap-0.5 after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary-600"
              >
                <span className="break-words whitespace-pre-wrap text-ink-900">
                  {feedback.message}
                </span>
                <span className="text-ink-500">
                  {feedback.productName} #{feedback.clusterNo}
                </span>
              </Link>
            </td>
            <td className="py-4.5 text-ink-700">{feedback.authorName}</td>
            <td className="py-4.5 text-ink-700">{formatKoreanDate(feedback.createdAt)}</td>
            <td className="py-4.5 text-ink-500">
              <ChevronRight aria-hidden className="size-4.5" />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
