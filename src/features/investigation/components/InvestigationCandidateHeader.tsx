import { ChevronLeft } from 'lucide-react'
import { generatePath, Link } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import { INVESTIGATION_STATUS_LABEL } from '@/features/investigation/constants/investigationCandidateList'
import type { InvestigationCandidateDetail } from '@/features/investigation/types/investigation'
import { cn } from '@/lib/cn'
import { formatKoreanDate } from '@/lib/date'

type InvestigationCandidateHeaderProps = {
  candidate: InvestigationCandidateDetail
  /** 돌아갈 목록 주소(탭·페이지 포함) */
  listPath: string
}

export function InvestigationCandidateHeader({
  candidate,
  listPath,
}: InvestigationCandidateHeaderProps) {
  const isDone = candidate.investigation !== null

  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-3.5">
        <Link
          to={listPath}
          className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-canvas py-1.5 pr-3 pl-2 text-body font-medium text-ink-700 hover:bg-line focus-visible:outline-2 focus-visible:outline-primary-600"
        >
          <ChevronLeft aria-hidden className="size-4" />
          조사 후보
        </Link>
        <h1 className="text-title font-bold text-ink-900">
          {candidate.productName} 군집 #{candidate.candidateId}
        </h1>
        <dl className="flex flex-wrap gap-6 text-body">
          <div className="flex gap-1.5">
            <dt className="text-ink-500">전달일</dt>
            <dd className="font-semibold text-ink-900">
              {formatKoreanDate(candidate.forwardedAt)}
            </dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-ink-500">조사 상태</dt>
            <dd className={cn('font-semibold', isDone ? 'text-ink-700' : 'text-brand')}>
              {INVESTIGATION_STATUS_LABEL[isDone ? 'DONE' : 'IN_PROGRESS']}
            </dd>
          </div>
          {candidate.sameProductClusters.length > 0 ? (
            <div className="flex gap-1.5">
              <dt className="text-ink-500">같은 제품 군집</dt>
              <dd className="flex flex-wrap gap-2 font-bold text-brand">
                {candidate.sameProductClusters.map(({ candidateId }) => (
                  <Link
                    key={candidateId}
                    to={generatePath(ROUTES.investigatorCandidateDetail, {
                      candidateId: String(candidateId),
                    })}
                    state={{ from: listPath }}
                    className="hover:underline focus-visible:outline-2 focus-visible:outline-primary-600"
                  >
                    #{candidateId}
                  </Link>
                ))}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
      {/* TODO(VIDI-127): buttonClass가 develop에 들어오면 클래스를 buttonClass({ variant: 'secondary' })로 바꾼다. */}
      <Link
        to={generatePath(ROUTES.investigatorCandidateEvidence, {
          candidateId: String(candidate.candidateId),
        })}
        state={{ from: listPath }}
        className="inline-flex h-10 shrink-0 items-center rounded-[10px] border border-line-strong bg-surface px-4 text-body font-medium text-ink-700 hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
      >
        증거 상세 보기
      </Link>
    </header>
  )
}
