import { PageHeader } from '@/components/layout/PageHeader'
import { FilterTabs } from '@/components/ui/FilterTabs'
import { InvestigationCandidateListContent } from '@/features/investigation/components/InvestigationCandidateListContent'
import { INVESTIGATION_CANDIDATE_TABS } from '@/features/investigation/constants/investigationCandidateList'
import { useInvestigationCandidates } from '@/features/investigation/hooks/useInvestigationCandidates'
import { useClampPage } from '@/hooks/useClampPage'
import { useListSearchParams } from '@/hooks/useListSearchParams'

export function InvestigatorCandidateListPage() {
  // 정렬은 서버가 전달일 최신순으로 고정한다.
  const { tab, page, setTab, setPage } = useListSearchParams({
    tabs: INVESTIGATION_CANDIDATE_TABS.map((option) => option.value),
    sorts: ['FORWARDED_AT'],
  })
  const { data, error, fetchStatus, isFetching, isPlaceholderData, isSuccess, refetch } =
    useInvestigationCandidates({ tab, page })
  // 조회가 성공으로 끝났을 때만 보정한다. 그 전의 전체 페이지 수는 이전 목록이나 캐시에 남은 값일 수 있다.
  const isSettled = isSuccess && fetchStatus === 'idle'
  useClampPage(page, isSettled ? data.totalPages : 0, setPage)

  return (
    <>
      <PageHeader title="조사 후보" />
      <div className="flex flex-1 flex-col gap-5">
        <FilterTabs
          label="조사 상태"
          options={INVESTIGATION_CANDIDATE_TABS}
          value={tab}
          onChange={setTab}
        />
        <InvestigationCandidateListContent
          tab={tab}
          page={page}
          data={data}
          errorMessage={error?.message}
          isFetching={isFetching}
          isPlaceholderData={isPlaceholderData}
          onPageChange={setPage}
          onRetry={() => void refetch()}
        />
      </div>
    </>
  )
}
