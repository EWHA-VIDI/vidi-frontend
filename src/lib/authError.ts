import { toast } from 'sonner'

import { toApiRequestError } from '@/api/requestError'

export function getAuthError(error: unknown, fallback: string) {
  const failure = toApiRequestError(error)
  const system = failure.isNetworkError || failure.isTimeout || (failure.status ?? 0) >= 500
  const message =
    failure.data?.message.trim() ||
    (failure.isNetworkError || failure.isTimeout ? failure.message : fallback)
  const traceId = system ? failure.data?.traceId : undefined
  if (system) toast.error(message, { description: traceId ? `문의 번호 ${traceId}` : undefined })
  return { system, message, traceId, errors: failure.data?.errors ?? [] }
}
