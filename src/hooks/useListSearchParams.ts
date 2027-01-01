import { useCallback } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'

type ListSearchParamsOptions<Tab extends string, Sort extends string> = {
  tabs: readonly Tab[]
  sorts: readonly Sort[]
}

function pick<T extends string>(value: string | null, allowed: readonly T[]): T {
  const fallback = allowed[0]
  if (fallback === undefined) throw new Error('allowed 값이 비어 있습니다.')
  return allowed.find((item) => item === value) ?? fallback
}

/** 목록 화면의 탭·정렬·페이지를 주소에 둔다. 새로고침하거나 상세에서 돌아와도 같은 목록을 보여 준다. */
export function useListSearchParams<Tab extends string, Sort extends string>({
  tabs,
  sorts,
}: ListSearchParamsOptions<Tab, Sort>) {
  const [searchParams, setSearchParams] = useSearchParams()
  const { state } = useLocation()
  const tab = pick(searchParams.get('tab'), tabs)
  const sort = pick(searchParams.get('sort'), sorts)
  const parsedPage = Number(searchParams.get('page'))
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1

  const update = useCallback(
    (next: Partial<{ tab: Tab; sort: Sort; page: number }>, options?: { replace: boolean }) => {
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current)
          if (next.tab !== undefined) params.set('tab', next.tab)
          if (next.sort !== undefined) params.set('sort', next.sort)
          params.set('page', String(next.page ?? 1))
          return params
        },
        // 이전 화면에서 넘긴 값(돌아갈 목록 주소 등)을 잃지 않게 한다.
        { ...options, state },
      )
    },
    [setSearchParams, state],
  )

  return {
    tab,
    sort,
    page,
    setTab: (value: Tab) => update({ tab: value }),
    setSort: (value: Sort) => update({ sort: value }),
    setPage: useCallback(
      (value: number, options?: { replace: boolean }) => update({ page: value }, options),
      [update],
    ),
  }
}
