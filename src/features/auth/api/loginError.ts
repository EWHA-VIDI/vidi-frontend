import { isAxiosError } from 'axios'
import { z } from 'zod'

const loginErrorSchema = z.object({
  code: z.string(),
  errors: z.array(z.object({ field: z.string(), reason: z.string() })),
  message: z.string().trim().min(1),
  traceId: z.string().nullish(),
})

export function getLoginError(error: unknown) {
  const response = isAxiosError(error) ? error.response : undefined
  const result = loginErrorSchema.safeParse(response?.data)
  if (!result.success)
    return { message: '로그인할 수 없습니다. 잠시 후 다시 시도해 주세요.', errors: [] }

  const { message, traceId } = result.data
  return {
    errors: result.data.errors,
    message: traceId ? `${message} (문의 번호 ${traceId})` : message,
  }
}
