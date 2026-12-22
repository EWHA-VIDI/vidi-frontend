import { isAxiosError } from 'axios'
import { z } from 'zod'

const loginErrorSchema = z.object({
  message: z.string().trim().min(1),
  traceId: z.string().nullish(),
})

export function getLoginErrorMessage(error: unknown) {
  const response = isAxiosError(error) ? error.response : undefined
  const result = loginErrorSchema.safeParse(response?.data)
  if (!result.success) return '로그인할 수 없습니다. 잠시 후 다시 시도해 주세요.'

  const { message, traceId } = result.data
  return traceId ? `${message} (문의 번호 ${traceId})` : message
}
