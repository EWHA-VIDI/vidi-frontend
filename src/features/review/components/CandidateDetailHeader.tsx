import { ChevronLeft } from 'lucide-react'
import { generatePath, Link } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/constants/routes'
import {
  REVIEW_STATUS_LABEL,
  REVIEW_STATUS_TEXT_CLASS,
} from '@/features/review/constants/reviewStatus'
import type { CandidateDetail } from '@/features/review/types/review'
import { cn } from '@/lib/cn'
import { formatKoreanDate } from '@/lib/date'

type CandidateDetailHeaderProps = {
  candidate: CandidateDetail
  back: { to: string; label: string }
}

export function CandidateDetailHeader({ candidate, back }: CandidateDetailHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-3.5">
        <Link
          to={back.to}
          className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-canvas py-1.5 pr-3 pl-2 text-body leading-[19px] font-medium text-ink-700 hover:bg-line focus-visible:outline-2 focus-visible:outline-primary-600"
        >
          <ChevronLeft aria-hidden className="size-4" />
          {back.label}
        </Link>
        <h1 className="text-title leading-[33px] font-bold text-ink-900">
          {candidate.productName} 군집 #{candidate.clusterNo}
        </h1>
        <dl className="flex flex-wrap gap-6 text-body leading-[19px]">
          <div className="flex gap-1.5">
            <dt className="text-ink-500">탐지일</dt>
            <dd className="font-semibold text-ink-900">{formatKoreanDate(candidate.detectedAt)}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-ink-500">1차 검토</dt>
            <dd
              className={cn(
                'font-semibold',
                candidate.reviewStatus === 'PENDING'
                  ? REVIEW_STATUS_TEXT_CLASS.PENDING
                  : 'text-brand',
              )}
            >
              {REVIEW_STATUS_LABEL[candidate.reviewStatus]}
            </dd>
          </div>
          {candidate.sameProductClusters.length > 0 ? (
            <div className="flex gap-1.5">
              <dt className="text-ink-500">같은 제품 군집</dt>
              <dd className="flex gap-2 font-bold text-brand">
                {candidate.sameProductClusters.map((cluster) => (
                  <Link
                    key={cluster.id}
                    to={generatePath(ROUTES.adminCandidateDetail, {
                      candidateId: String(cluster.id),
                    })}
                    state={{ from: back.to }}
                    className="hover:underline focus-visible:outline-2 focus-visible:outline-primary-600"
                  >
                    #{cluster.clusterNo}
                  </Link>
                ))}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
      {/* TODO: 증거 상세(I3) 화면이 생기면 링크로 바꾼다. */}
      <Button
        variant="secondary"
        className="h-[41px] border-line"
        disabled
        title="증거 상세 화면을 준비하고 있습니다"
      >
        증거 상세 보기
      </Button>
    </header>
  )
}
