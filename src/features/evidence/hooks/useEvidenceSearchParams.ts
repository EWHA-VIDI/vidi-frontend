import { useCallback } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'

import { EVIDENCE_TABS, type EvidenceTab } from '@/features/evidence/constants/evidence'

/** 증거 상세의 탭과 페이지를 주소에 둔다. 돌아갈 목록 주소(location.state)는 그대로 넘긴다. */
export function useEvidenceSearchParams() {
  const { state } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab: EvidenceTab =
    EVIDENCE_TABS.find(({ value }) => value === searchParams.get('tab'))?.value ?? 'COMMENTS'
  const parsedPage = Number(searchParams.get('page'))
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1

  const update = useCallback(
    (nextTab: EvidenceTab, nextPage: number) =>
      setSearchParams({ tab: nextTab, page: String(nextPage) }, { state }),
    [setSearchParams, state],
  )

  return {
    tab,
    page,
    setTab: (value: EvidenceTab) => update(value, 1),
    setPage: (value: number) => update(tab, value),
  }
}
