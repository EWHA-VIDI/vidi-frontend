import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

import { EVIDENCE_VIEWS, type ViewLogPeriod } from '@/features/evidence/constants/evidenceViewLog'
import type { EvidenceViewLogFilters } from '@/features/evidence/types/evidenceViewLog'
import { getKoreanDateBefore, isDateString } from '@/lib/date'

/** 최근 7일은 오늘을 포함한다 */
const LAST_7_DAYS_OFFSET = 6

function readDate(value: string | null) {
  return value !== null && isDateString(value) ? value : undefined
}

/** 시작일이 종료일보다 늦은 기간은 조건 창과 마찬가지로 받지 않는다. */
function readPeriod(searchParams: URLSearchParams) {
  const period = { from: readDate(searchParams.get('from')), to: readDate(searchParams.get('to')) }
  return period.from && period.to && period.from > period.to ? {} : period
}

function readPositiveInteger(value: string | null) {
  const parsed = Number(value)
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined
}

function getPeriod({ from, to }: EvidenceViewLogFilters): ViewLogPeriod {
  if (!from && !to) return 'ALL'
  const today = getKoreanDateBefore(0)
  if (to !== today) return 'CUSTOM'
  if (from === today) return 'TODAY'
  return from === getKoreanDateBefore(LAST_7_DAYS_OFFSET) ? 'LAST_7_DAYS' : 'CUSTOM'
}

/** 열람 기록의 조건과 페이지를 주소에 둔다. 잘못된 값은 조건이 없는 것으로 본다. */
export function useViewLogSearchParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters: EvidenceViewLogFilters = {
    viewerName: searchParams.get('viewerName')?.trim() || undefined,
    ...readPeriod(searchParams),
    candidateId: readPositiveInteger(searchParams.get('candidateId')),
    view: EVIDENCE_VIEWS.find((view) => view === searchParams.get('view')),
  }

  /** 넘긴 조건만 바꾸고 첫 페이지로 돌아간다. 빈 문자열은 조건을 지운다. */
  const setFilters = useCallback(
    (next: Partial<Record<keyof EvidenceViewLogFilters, string>>) => {
      setSearchParams((current) => {
        const params = new URLSearchParams(current)
        for (const [key, value] of Object.entries(next)) {
          if (value) params.set(key, value)
          else params.delete(key)
        }
        params.delete('page')
        return params
      })
    },
    [setSearchParams],
  )

  const setPage = useCallback(
    (page: number, options?: { replace: boolean }) => {
      setSearchParams((current) => {
        const params = new URLSearchParams(current)
        params.set('page', String(page))
        return params
      }, options)
    },
    [setSearchParams],
  )

  const setPeriod = (period: ViewLogPeriod) => {
    if (period === 'CUSTOM') return
    const today = getKoreanDateBefore(0)
    if (period === 'ALL') setFilters({ from: '', to: '' })
    if (period === 'TODAY') setFilters({ from: today, to: today })
    if (period === 'LAST_7_DAYS')
      setFilters({ from: getKoreanDateBefore(LAST_7_DAYS_OFFSET), to: today })
  }

  return {
    filters,
    period: getPeriod(filters),
    page: readPositiveInteger(searchParams.get('page')) ?? 1,
    setFilters,
    setPeriod,
    setPage,
  }
}
