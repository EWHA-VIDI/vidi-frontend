import { z } from 'zod'

export const feedbackSchema = z.object({
  message: z.string().trim().min(1, '의견을 입력해 주세요.'),
})

export type FeedbackFormValues = z.infer<typeof feedbackSchema>
