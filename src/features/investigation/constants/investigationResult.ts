import type { InvestigationResult } from '@/features/investigation/types/investigation'

export const INVESTIGATION_RESULT_LABEL: Record<InvestigationResult, string> = {
  SUSPECTED: '광고 의심',
  NOT_AD: '광고 아님',
  HOLD: '보류',
}
