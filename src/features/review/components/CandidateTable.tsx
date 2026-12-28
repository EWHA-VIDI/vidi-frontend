import { ChevronRight } from 'lucide-react'
import { generatePath, Link, useLocation } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import {
  REVIEW_STATUS_LABEL,
  REVIEW_STATUS_TEXT_CLASS,
} from '@/features/review/constants/reviewStatus'
import type { CandidateSummary } from '@/features/review/types/review'
import { cn } from '@/lib/cn'
import { formatKoreanDate } from '@/lib/date'

type CandidateTableProps = {
  candidates: readonly CandidateSummary[]
}

export function CandidateTable({ candidates }: CandidateTableProps) {
  const location = useLocation()
  // 상세에서 목록으로 돌아올 때 탭·정렬·페이지를 되살리려고 지금 주소를 넘긴다.
  const from = `${location.pathname}${location.search}`

  return (
    <table className="w-full table-fixed border-collapse text-left">
      <thead>
        <tr className="border-b border-line text-body leading-[1.2] text-ink-500">
          <th scope="col" className="px-4 py-2.5 font-normal">
            제품
          </th>
          <th scope="col" className="w-22.5 py-2.5 font-normal">
            점수
          </th>
          <th scope="col" className="w-35 py-2.5 font-normal">
            탐지일
          </th>
          <th scope="col" className="w-30 py-2.5 font-normal">
            1차 검토
          </th>
          <th scope="col" className="w-10 py-2.5">
            <span className="sr-only">상세</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {candidates.map((candidate) => {
          const isPending = candidate.reviewStatus === 'PENDING'
          return (
            <tr
              key={candidate.id}
              className={cn(
                'relative border-b text-body leading-[1.2]',
                isPending
                  ? 'border-line bg-surface hover:bg-subtle'
                  : 'border-surface bg-subtle hover:bg-canvas',
              )}
            >
              <td className="px-4 py-5">
                <Link
                  to={generatePath(ROUTES.adminCandidateDetail, {
                    candidateId: String(candidate.id),
                  })}
                  state={{ from }}
                  className={cn(
                    'after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary-600',
                    isPending ? 'font-semibold text-ink-900' : 'text-ink-700',
                  )}
                >
                  {candidate.productName}
                  <span className="ml-2 text-caption font-normal text-ink-500">
                    #{candidate.clusterNo}
                  </span>
                </Link>
              </td>
              <td className="py-5 font-semibold text-ink-900">{candidate.score}</td>
              <td className="py-5 text-ink-700">{formatKoreanDate(candidate.detectedAt)}</td>
              <td
                className={cn('py-5 font-medium', REVIEW_STATUS_TEXT_CLASS[candidate.reviewStatus])}
              >
                <span className="inline-block py-1">
                  {REVIEW_STATUS_LABEL[candidate.reviewStatus]}
                </span>
              </td>
              <td className="py-5 text-ink-500">
                <ChevronRight aria-hidden className="size-4.5" />
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
