import { z } from 'zod'

import { INVESTIGATION_RESULTS } from '@/features/investigation/constants/investigationResult'

const REQUIRED_MESSAGE = '판단 결과와 판단 근거를 모두 입력해야 저장할 수 있습니다.'
const MAX_REASON_LENGTH = 1000

export const investigationResultSchema = z.object({
  result: z.enum(INVESTIGATION_RESULTS, { message: REQUIRED_MESSAGE }),
  reason: z
    .string()
    .trim()
    .min(1, REQUIRED_MESSAGE)
    .max(MAX_REASON_LENGTH, `판단 근거는 ${MAX_REASON_LENGTH}자까지 입력할 수 있습니다.`),
})

export type InvestigationResultFormValues = z.infer<typeof investigationResultSchema>
