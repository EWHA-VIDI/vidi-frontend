import { ChevronRight } from 'lucide-react'
import { generatePath, Link, useLocation } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import { INVESTIGATION_STATUS_LABEL } from '@/features/investigation/constants/investigationCandidateList'
import type { InvestigationCandidateSummary } from '@/features/investigation/types/investigation'
import { cn } from '@/lib/cn'

type InvestigationCandidateTableProps = {
  candidates: readonly InvestigationCandidateSummary[]
}

export function InvestigationCandidateTable({ candidates }: InvestigationCandidateTableProps) {
  const location = useLocation()
  // 상세에서 목록으로 돌아올 때 탭·페이지를 되살리려고 지금 주소를 넘긴다.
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
            전달일
          </th>
          <th scope="col" className="w-30 py-2.5 font-normal">
            조사 상태
          </th>
          <th scope="col" className="w-10 py-2.5">
            <span className="sr-only">상세</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {candidates.map((candidate) => {
          const isDone = candidate.investigated
          return (
            <tr
              key={candidate.candidateId}
              className={cn(
                'relative border-b text-body leading-[1.2]',
                isDone
                  ? 'border-surface bg-subtle hover:bg-canvas'
                  : 'border-line bg-surface hover:bg-subtle',
              )}
            >
              <td className="px-4 py-5">
                <Link
                  to={generatePath(ROUTES.investigatorCandidateDetail, {
                    candidateId: String(candidate.candidateId),
                  })}
                  state={{ from }}
                  className={cn(
                    'after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary-600',
                    isDone ? 'text-ink-700' : 'font-semibold text-ink-900',
                  )}
                >
                  {candidate.productName}
                  <span className="ml-2 text-caption font-normal text-ink-500">
                    #{candidate.candidateId}
                  </span>
                </Link>
              </td>
              <td className="py-5 font-semibold text-ink-900">{candidate.score}</td>
              {/* 서버가 이미 한국 날짜로 보내므로 시간대를 바꾸지 않고 구분 기호만 바꾼다. */}
              <td className="py-5 text-ink-700">{candidate.forwardedAt.replaceAll('-', '.')}</td>
              <td className={cn('py-5 font-medium', isDone ? 'text-ink-700' : 'text-brand')}>
                <span className="inline-block py-1">
                  {INVESTIGATION_STATUS_LABEL[isDone ? 'DONE' : 'IN_PROGRESS']}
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
