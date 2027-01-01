import type { InvestigationResult } from '@/features/investigation/types/investigation'

export const INVESTIGATION_RESULT_LABEL: Record<InvestigationResult, string> = {
  SUSPECTED: '광고 의심',
  NOT_AD: '광고 아님',
  HOLD: '보류',
}

export const INVESTIGATION_RESULTS = ['SUSPECTED', 'NOT_AD', 'HOLD'] as const
