import { isAxiosError } from 'axios'
import { z } from 'zod'

import { getApiError } from '@/lib/apiError'

const errorSchema = z.object({
  message: z.string().trim(),
  errors: z.array(z.object({ field: z.string(), reason: z.string() })).catch([]),
})

export function getAuthError(error: unknown, fallback: string) {
  const response = isAxiosError(error) ? error.response : undefined
  const data = errorSchema.safeParse(response?.data).data
  const traceId = response && response.status >= 500 ? getApiError(error)?.traceId : undefined
  return {
    errors: data?.errors ?? [],
    message: data?.message || fallback,
    traceId,
  }
}
