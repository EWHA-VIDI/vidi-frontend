import { EmptyState } from '@/components/feedback/EmptyState'
import { Button } from '@/components/ui/Button'
import { Pagination } from '@/components/ui/Pagination'
import { InvestigationCandidateTable } from '@/features/investigation/components/InvestigationCandidateTable'
import {
  INVESTIGATION_CANDIDATE_EMPTY_TITLE,
  type InvestigationCandidateTab,
} from '@/features/investigation/constants/investigationCandidateList'
import type { InvestigationCandidateSummary } from '@/features/investigation/types/investigation'
import { cn } from '@/lib/cn'
import type { PageResponse } from '@/types/api'

type InvestigationCandidateListContentProps = {
  tab: InvestigationCandidateTab
  /** 화면의 페이지 번호(1부터) */
  page: number
  data?: PageResponse<InvestigationCandidateSummary>
  /** 조회에 실패했을 때 보여 줄 문구 */
  errorMessage?: string
  isFetching: boolean
  /** 새 페이지를 불러오는 동안 이전 페이지 목록을 보여 주고 있으면 true */
  isPlaceholderData: boolean
  onPageChange: (page: number) => void
  onRetry: () => void
}

export function InvestigationCandidateListContent({
  tab,
  page,
  data,
  errorMessage,
  isFetching,
  isPlaceholderData,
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
      <p
        role="status"
        className="mt-3 flex flex-1 items-center justify-center text-heading font-semibold text-ink-900"
      >
        {INVESTIGATION_CANDIDATE_EMPTY_TITLE[tab]}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {/* 이전 페이지의 후보로 들어가면 돌아올 주소와 맞지 않으므로 새 목록이 올 때까지 누를 수 없게 한다. */}
      <div
        inert={isPlaceholderData}
        aria-busy={isPlaceholderData}
        className={cn(isPlaceholderData && 'opacity-50')}
      >
        <InvestigationCandidateTable candidates={data.content} />
      </div>
      <Pagination page={page} totalPages={data.totalPages} onChange={onPageChange} />
    </div>
  )
}
