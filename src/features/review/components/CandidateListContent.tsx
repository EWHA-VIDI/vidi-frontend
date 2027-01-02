import { EmptyState } from '@/components/feedback/EmptyState'
import { Button } from '@/components/ui/Button'
import { Pagination } from '@/components/ui/Pagination'
import { CandidateTable } from '@/features/review/components/CandidateTable'
import type { CandidateSummary } from '@/features/review/types/review'

type CandidateListContentProps = {
  candidates: readonly CandidateSummary[]
  isError: boolean
  emptyTitle: string
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  onRetry: () => void
}

export function CandidateListContent({
  candidates,
  isError,
  emptyTitle,
  page,
  totalPages,
  onPageChange,
  onRetry,
}: CandidateListContentProps) {
  if (isError) {
    return (
      <EmptyState
        isAlert
        title="후보 목록을 불러오지 못했습니다"
        description="일시적인 오류입니다. 다시 시도하면 선택한 탭과 정렬을 유지해 다시 조회합니다."
        action={
          <Button
            variant="secondary"
            className="w-35 rounded-lg text-[15px] text-ink-900"
            onClick={onRetry}
          >
            다시 시도
          </Button>
        }
      />
    )
  }

  if (candidates.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description="새 분석 결과가 올라오면 점수가 높은 순으로 여기에 표시됩니다."
        action={
          <Button
            variant="secondary"
            className="w-35 rounded-lg text-[15px] text-ink-900"
            onClick={onRetry}
          >
            새로고침
          </Button>
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <CandidateTable candidates={candidates} />
      <Pagination page={page} totalPages={totalPages} onChange={onPageChange} />
    </div>
  )
}
