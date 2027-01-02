import { useLocation } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'

function readFrom(state: unknown) {
  if (typeof state !== 'object' || state === null || !('from' in state)) return null
  return typeof state.from === 'string' ? state.from : null
}

/** 상세로 들어오기 전에 보던 조사 후보 목록(탭·페이지 포함) 주소. 주소로 바로 들어왔으면 첫 목록이다. */
export function useCandidateListPath() {
  const from = readFrom(useLocation().state)
  const isListPath =
    from === ROUTES.investigatorCandidates || from?.startsWith(`${ROUTES.investigatorCandidates}?`)
  return from && isListPath ? from : ROUTES.investigatorCandidates
}
