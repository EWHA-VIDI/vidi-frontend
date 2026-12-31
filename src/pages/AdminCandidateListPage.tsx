import { PageHeader } from '@/components/layout/PageHeader'
import { FilterTabs } from '@/components/ui/FilterTabs'
import { Select } from '@/components/ui/Select'
import { CandidateListContent } from '@/features/review/components/CandidateListContent'
import {
  CANDIDATE_EMPTY_TITLE,
  CANDIDATE_SORTS,
  CANDIDATE_TABS,
  type CandidateSort,
} from '@/features/review/constants/candidateList'
import { useCandidateList } from '@/features/review/hooks/useCandidateList'
import { useClampPage } from '@/hooks/useClampPage'
import { useListSearchParams } from '@/hooks/useListSearchParams'

const SORT_VALUES: readonly CandidateSort[] = ['SCORE']

export function AdminCandidateListPage() {
  const { tab, sort, page, setTab, setSort, setPage } = useListSearchParams({
    tabs: CANDIDATE_TABS.map((option) => option.value),
    sorts: SORT_VALUES,
  })
  const { data, isError, refetch } = useCandidateList({ tab, sort, page })
  const isClamping = useClampPage(page, data.totalPages, setPage)

  return (
    <>
      <PageHeader title="탐지 후보" />
      <div className="flex flex-col gap-5">
        <FilterTabs
          label="1차 검토 상태"
          options={CANDIDATE_TABS}
          value={tab}
          onChange={setTab}
          trailing={
            <Select
              size="sm"
              aria-label="정렬"
              options={CANDIDATE_SORTS}
              value={sort}
              onChange={(event) =>
                setSort(SORT_VALUES.find((value) => value === event.target.value) ?? 'SCORE')
              }
            />
          }
        />
        {isClamping ? null : (
          <CandidateListContent
            candidates={data.content}
            isError={isError}
            emptyTitle={CANDIDATE_EMPTY_TITLE[tab]}
            page={page}
            totalPages={data.totalPages}
            onPageChange={setPage}
            onRetry={refetch}
          />
        )}
      </div>
    </>
  )
}
