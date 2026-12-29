import { ChevronLeft } from 'lucide-react'
import { generatePath, Link } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import type { InvestigationCandidateDetail } from '@/features/investigation/types/investigation'
import { formatKoreanDate } from '@/lib/date'

// TODO(VIDI-127): buttonClass가 develop에 들어오면 buttonClass({ variant: 'secondary' })로 바꾼다.
const LINK_BUTTON_CLASS =
  'inline-flex h-10 shrink-0 items-center rounded-[10px] border border-line bg-surface px-4 text-body font-medium text-ink-700 hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600'

type InvestigationCandidateHeaderProps = {
  candidate: InvestigationCandidateDetail
  /** 돌아갈 목록 주소(탭·페이지 포함) */
  listPath: string
}

export function InvestigationCandidateHeader({
  candidate,
  listPath,
}: InvestigationCandidateHeaderProps) {
  const candidateId = String(candidate.candidateId)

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
            <dt className="text-ink-500">전달한 관리자</dt>
            <dd className="font-semibold text-ink-900">{candidate.forwardedBy}</dd>
          </div>
          {candidate.sameProductClusters.length > 0 ? (
            <div className="flex gap-1.5">
              <dt className="text-ink-500">같은 제품 군집</dt>
              <dd className="flex flex-wrap gap-2 font-bold text-brand">
                {candidate.sameProductClusters.map((cluster) => (
                  <Link
                    key={cluster.candidateId}
                    to={generatePath(ROUTES.investigatorCandidateDetail, {
                      candidateId: String(cluster.candidateId),
                    })}
                    state={{ from: listPath }}
                    className="hover:underline focus-visible:outline-2 focus-visible:outline-primary-600"
                  >
                    #{cluster.candidateId}
                  </Link>
                ))}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
      <div className="flex gap-2.5">
        <Link
          to={generatePath(ROUTES.investigatorCandidateEvidence, { candidateId })}
          state={{ from: listPath }}
          className={LINK_BUTTON_CLASS}
        >
          증거 상세 보기
        </Link>
        <Link
          to={generatePath(ROUTES.investigatorCandidateEvidenceTable, { candidateId })}
          state={{ from: listPath }}
          className={LINK_BUTTON_CLASS}
        >
          표 보기
        </Link>
      </div>
    </header>
  )
}
