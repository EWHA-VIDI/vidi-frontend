import { ChevronLeft } from 'lucide-react'
import { generatePath, Link } from 'react-router-dom'

import { EvidenceNotice } from '@/components/evidence/EvidenceNotice'
import { ROUTES } from '@/constants/routes'

type EvidenceTableHeaderProps = {
  candidateId: number
  /** 증거를 불러오기 전에는 모른다 */
  productName?: string
  /** 후보 상세에서 돌아갈 목록 주소(탭·페이지 포함) */
  listPath: string
}

export function EvidenceTableHeader({
  candidateId,
  productName,
  listPath,
}: EvidenceTableHeaderProps) {
  return (
    <header className="flex flex-col gap-3.5">
      <Link
        to={generatePath(ROUTES.investigatorCandidateDetail, { candidateId: String(candidateId) })}
        state={{ from: listPath }}
        className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-canvas py-1.5 pr-3 pl-2 text-body font-medium text-ink-700 hover:bg-line focus-visible:outline-2 focus-visible:outline-primary-600"
      >
        <ChevronLeft aria-hidden className="size-4" />
        후보 상세로 돌아가기
      </Link>
      <h1 className="text-title font-bold text-ink-900">표 보기</h1>
      <dl className="flex flex-wrap gap-6 text-body">
        {productName ? (
          <div className="flex gap-1.5">
            <dt className="text-ink-500">제품</dt>
            <dd className="font-semibold text-ink-900">{productName}</dd>
          </div>
        ) : null}
        <div className="flex gap-1.5">
          <dt className="text-ink-500">군집</dt>
          <dd className="font-semibold text-ink-900">#{candidateId}</dd>
        </div>
      </dl>
      <EvidenceNotice />
    </header>
  )
}
