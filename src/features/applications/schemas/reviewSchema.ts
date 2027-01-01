import { z } from 'zod'

export const reviewSchema = z
  .object({
    decision: z.enum(['APPROVED', 'REJECTED']),
    checked: z.boolean(),
    reason: z.string(),
  })
  .superRefine((input, ctx) => {
    if (input.decision === 'REJECTED' && !input.reason.trim()) {
      ctx.addIssue({ code: 'custom', path: ['reason'], message: '반려 사유를 입력해 주세요.' })
    }
    if (input.decision === 'APPROVED' && !input.checked) {
      ctx.addIssue({ code: 'custom', path: ['checked'], message: '서류의 이름을 확인해 주세요.' })
    }
  })
export type ReviewValues = z.infer<typeof reviewSchema>
