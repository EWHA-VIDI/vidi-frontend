import { z } from 'zod'

export const reviewCommentSchema = z.object({
  comment: z.string().trim().min(1, '검토 의견을 입력해야 전달하거나 제외할 수 있습니다.'),
})

export type ReviewCommentFormValues = z.infer<typeof reviewCommentSchema>
