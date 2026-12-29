import { EmptyState } from '@/components/feedback/EmptyState'
import { Button } from '@/components/ui/Button'
import { Pagination } from '@/components/ui/Pagination'
import { InvestigationCandidateTable } from '@/features/investigation/components/InvestigationCandidateTable'
import {
  INVESTIGATION_CANDIDATE_EMPTY,
  type InvestigationCandidateTab,
} from '@/features/investigation/constants/investigationCandidateList'
import type { InvestigationCandidateSummary } from '@/features/investigation/types/investigation'
import type { PageResponse } from '@/types/api'

type InvestigationCandidateListContentProps = {
  tab: InvestigationCandidateTab
  /** 화면의 페이지 번호(1부터) */
  page: number
  data?: PageResponse<InvestigationCandidateSummary>
  /** 조회에 실패했을 때 보여 줄 문구 */
  errorMessage?: string
  isFetching: boolean
  onPageChange: (page: number) => void
  onRetry: () => void
}

export function InvestigationCandidateListContent({
  tab,
  page,
  data,
  errorMessage,
  isFetching,
  onPageChange,
  onRetry,
}: InvestigationCandidateListContentProps) {
  if (errorMessage !== undefined) {
    return (
      <EmptyState
        isAlert
        title="조사 후보를 불러오지 못했습니다"
        description={errorMessage}
        action={
          <Button variant="secondary" className="w-35" disabled={isFetching} onClick={onRetry}>
            다시 시도
          </Button>
        }
      />
    )
  }

  // 마지막 페이지를 넘은 주소는 마지막 페이지로 바뀌는 중이므로 빈 목록으로 안내하지 않는다.
  const isBeyondLastPage = data !== undefined && data.totalPages > 0 && page > data.totalPages
  if (!data || isBeyondLastPage) {
    return <EmptyState title="조사 후보를 불러오는 중입니다" />
  }

  if (data.content.length === 0) {
    return (
      <EmptyState
        {...INVESTIGATION_CANDIDATE_EMPTY[tab]}
        action={
          <Button variant="secondary" className="w-35" disabled={isFetching} onClick={onRetry}>
            새로고침
          </Button>
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <InvestigationCandidateTable candidates={data.content} />
      <Pagination page={page} totalPages={data.totalPages} onChange={onPageChange} />
    </div>
  )
}
