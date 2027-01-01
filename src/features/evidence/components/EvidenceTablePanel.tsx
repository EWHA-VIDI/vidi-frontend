import type { ReactNode } from 'react'

import { ProtectedEvidence } from '@/components/evidence/ProtectedEvidence'
import { EmptyState } from '@/components/feedback/EmptyState'
import { Button } from '@/components/ui/Button'
import { Pagination } from '@/components/ui/Pagination'
import type { ApiRequestError } from '@/lib/apiError'
import { cn } from '@/lib/cn'

type EvidenceTablePanelProps = {
  /** 화면의 페이지 번호(1부터) */
  page: number
  data?: { viewerName: string; hasNext: boolean; content: readonly unknown[] }
  error: ApiRequestError | null
  isFetching: boolean
  /** 새 페이지를 불러오는 동안 이전 페이지를 보여 주고 있으면 true */
  isPlaceholderData: boolean
  onPageChange: (page: number) => void
  onRetry: () => void
  /** 증거 표 */
  children: ReactNode
}

/** 증거 표의 조회 상태를 안내하고, 표를 열람 보호로 감싼다. */
export function EvidenceTablePanel({
  page,
  data,
  error,
  isFetching,
  isPlaceholderData,
  onPageChange,
  onRetry,
  children,
}: EvidenceTablePanelProps) {
  if (error?.data?.code === 'NOT_FOUND') {
    return <EmptyState isAlert title="증거를 찾을 수 없습니다" description={error.message} />
  }

  if (error) {
    return (
      <EmptyState
        isAlert
        title="증거를 불러오지 못했습니다"
        description={error.message}
        action={
          <Button variant="secondary" className="w-35" disabled={isFetching} onClick={onRetry}>
            다시 시도
          </Button>
        }
      />
    )
  }

  if (!data) return <EmptyState title="증거를 불러오는 중입니다" />

  if (data.content.length === 0) {
    return page > 1 ? (
      <EmptyState
        title="이 페이지에는 증거가 없습니다"
        action={
          <Button variant="secondary" onClick={() => onPageChange(1)}>
            첫 페이지로
          </Button>
        }
      />
    ) : (
      <EmptyState title="표시할 증거 없음" />
    )
  }

  // 이전 페이지의 hasNext로 새 페이지의 다음 번호를 만들지 않는다.
  const hasNext = data.hasNext && !isPlaceholderData

  return (
    <div
      inert={isPlaceholderData}
      aria-busy={isPlaceholderData}
      className={cn('flex flex-col gap-4', isPlaceholderData && 'opacity-50')}
    >
      <ProtectedEvidence viewerLabel={`${data.viewerName} 조사관`}>{children}</ProtectedEvidence>
      {/* 서버가 전체 건수를 알려 주지 않으므로 다음 페이지까지만 번호를 보여 주고, 한 페이지뿐이면 숨긴다. */}
      {page > 1 || hasNext ? (
        <Pagination page={page} totalPages={hasNext ? page + 1 : page} onChange={onPageChange} />
      ) : null}
    </div>
  )
}
