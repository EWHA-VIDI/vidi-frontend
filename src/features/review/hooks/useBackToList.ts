import { useLocation } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'

const LIST_LABELS = [
  { path: ROUTES.adminCandidates, label: '탐지 후보' },
  { path: ROUTES.adminReviews, label: '검토 이력' },
  { path: ROUTES.adminFeedback, label: '피드백' },
] as const

function readFrom(state: unknown) {
  if (typeof state !== 'object' || state === null || !('from' in state)) return null
  return typeof state.from === 'string' ? state.from : null
}

/** 후보 상세로 들어온 목록(A2·A4·A5)과 그때의 탭·정렬·페이지로 돌아가는 주소와 이름을 돌려준다. */
export function useBackToList() {
  const from = readFrom(useLocation().state)
  const matched = from
    ? LIST_LABELS.find(({ path }) => from === path || from.startsWith(`${path}?`))
    : undefined

  if (!from || !matched) return { to: ROUTES.adminCandidates, label: '탐지 후보' }
  return { to: from, label: matched.label }
}
