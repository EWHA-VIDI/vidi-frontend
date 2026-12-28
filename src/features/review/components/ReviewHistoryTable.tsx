import { ChevronRight } from 'lucide-react'
import { generatePath, Link, useLocation } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import {
  REVIEW_STATUS_LABEL,
  REVIEW_STATUS_TEXT_CLASS,
} from '@/features/review/constants/reviewStatus'
import type { ReviewHistoryItem } from '@/features/review/types/review'
import { cn } from '@/lib/cn'
import { formatKoreanDate } from '@/lib/date'

type ReviewHistoryTableProps = {
  items: readonly ReviewHistoryItem[]
}

export function ReviewHistoryTable({ items }: ReviewHistoryTableProps) {
  const location = useLocation()
  const from = `${location.pathname}${location.search}`

  return (
    <table className="w-full table-fixed border-collapse text-left">
      <thead>
        <tr className="border-b border-line text-body leading-[1.2] text-ink-500">
          <th scope="col" className="py-2.5 font-normal">
            제품
          </th>
          <th scope="col" className="w-22.5 py-2.5 font-normal">
            1차 결과
          </th>
          <th scope="col" className="w-35 py-2.5 font-normal">
            검토일
          </th>
          <th scope="col" className="w-10 py-2.5">
            <span className="sr-only">상세</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr
            key={item.candidateId}
            className="relative border-b border-line text-body leading-[1.2] hover:bg-subtle"
          >
            <td className="py-5">
              <Link
                to={generatePath(ROUTES.adminCandidateDetail, {
                  candidateId: String(item.candidateId),
                })}
                state={{ from }}
                className="font-medium text-ink-900 after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary-600"
              >
                {item.productName}
                <span className="ml-2 text-caption font-normal text-ink-500">
                  #{item.clusterNo}
                </span>
              </Link>
            </td>
            <td className={cn('py-5', REVIEW_STATUS_TEXT_CLASS[item.decision])}>
              {REVIEW_STATUS_LABEL[item.decision]}
            </td>
            <td className="py-5 text-ink-700">{formatKoreanDate(item.reviewedAt)}</td>
            <td className="py-5 text-ink-500">
              <ChevronRight aria-hidden className="size-4.5" />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
