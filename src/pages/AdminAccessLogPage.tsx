import { PageHeader } from '@/components/layout/PageHeader'
import { FilterTabs } from '@/components/ui/FilterTabs'
import { ViewLogFilters } from '@/features/evidence/components/ViewLogFilters'
import { ViewLogListContent } from '@/features/evidence/components/ViewLogListContent'
import { VIEW_LOG_PERIOD_TABS } from '@/features/evidence/constants/evidenceViewLog'
import { useEvidenceViewLogs } from '@/features/evidence/hooks/useEvidenceViewLogs'
import { useViewLogSearchParams } from '@/features/evidence/hooks/useViewLogSearchParams'
import { useClampPage } from '@/hooks/useClampPage'

export function AdminAccessLogPage() {
  const { filters, period, page, setFilters, setPeriod, setPage } = useViewLogSearchParams()
  const { data, error, isFetching, isPlaceholderData, refetch } = useEvidenceViewLogs(filters, page)
  // 새 페이지를 불러오는 동안에는 이전 목록의 전체 페이지 수로 보정하지 않는다.
  useClampPage(page, isPlaceholderData ? 0 : (data?.totalPages ?? 0), setPage)

  return (
    <>
      <PageHeader title="열람 기록" />
      <div className="flex flex-col gap-5">
        <FilterTabs
          label="열람 기간"
          options={VIEW_LOG_PERIOD_TABS}
          value={period}
          onChange={setPeriod}
          trailing={<ViewLogFilters filters={filters} period={period} onChange={setFilters} />}
        />
        <ViewLogListContent
          page={page}
          data={data}
          errorMessage={error?.message}
          hasFilters={Object.values(filters).some((value) => value !== undefined)}
          isFetching={isFetching}
          onPageChange={setPage}
          onRetry={() => void refetch()}
        />
      </div>
    </>
  )
}
