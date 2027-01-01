import { EmptyState } from '@/components/feedback/EmptyState'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { FilterTabs } from '@/components/ui/FilterTabs'
import { Pagination } from '@/components/ui/Pagination'
import { Select } from '@/components/ui/Select'
import { ReviewHistoryTable } from '@/features/review/components/ReviewHistoryTable'
import {
  REVIEW_HISTORY_EMPTY_TITLE,
  REVIEW_HISTORY_SORT_VALUES,
  REVIEW_HISTORY_SORTS,
  REVIEW_HISTORY_TABS,
} from '@/features/review/constants/reviewHistory'
import { useReviewHistory } from '@/features/review/hooks/useReviewHistory'
import { useClampPage } from '@/hooks/useClampPage'
import { useListSearchParams } from '@/hooks/useListSearchParams'

export function AdminReviewHistoryPage() {
  const { tab, sort, page, setTab, setSort, setPage } = useListSearchParams({
    tabs: REVIEW_HISTORY_TABS.map((option) => option.value),
    sorts: REVIEW_HISTORY_SORT_VALUES,
  })
  const { data, isError, refetch } = useReviewHistory({ tab, sort, page })
  const isClamping = useClampPage(page, data.totalPages, setPage)

  return (
    <>
      <PageHeader title="검토 이력" />
      <div className="flex flex-col gap-5">
        <FilterTabs
          label="1차 결과"
          options={REVIEW_HISTORY_TABS}
          value={tab}
          onChange={setTab}
          trailing={
            <Select
              size="sm"
              aria-label="정렬"
              options={REVIEW_HISTORY_SORTS}
              value={sort}
              onChange={(event) =>
                setSort(
                  REVIEW_HISTORY_SORT_VALUES.find((value) => value === event.target.value) ??
                    'RECENT',
                )
              }
            />
          }
        />
        {isError ? (
          <EmptyState
            isAlert
            title="검토 이력을 불러오지 못했습니다"
            description="일시적인 오류입니다. 다시 시도해 주세요."
            action={
              <Button
                variant="secondary"
                className="w-35 rounded-lg text-[15px] text-ink-900"
                onClick={refetch}
              >
                다시 시도
              </Button>
            }
          />
        ) : isClamping ? null : data.content.length === 0 ? (
          <EmptyState
            title={REVIEW_HISTORY_EMPTY_TITLE[tab]}
            description="탐지 후보를 전달하거나 제외하면 여기에 기록됩니다."
          />
        ) : (
          <>
            <ReviewHistoryTable items={data.content} />
            <Pagination page={page} totalPages={data.totalPages} onChange={setPage} />
          </>
        )}
      </div>
    </>
  )
}
