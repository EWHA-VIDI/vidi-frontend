import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'

import { apiClient } from '@/api/client'
import { AuthSessionResponseStatus } from '@/api/generated/model'

const optionalText = z.string().nullish()
const statusDetails = z.object({
  status: z.enum(AuthSessionResponseStatus),
  appliedAt: optionalText,
  organization: optionalText,
  documentName: optionalText,
  rejectReason: optionalText,
  rejectedAt: optionalText,
  approvedAt: optionalText,
  suspendedAt: optionalText,
  contact: optionalText,
})

export function useAccountStatus(version: number) {
  return useQuery({
    queryKey: ['me', 'status', version],
    queryFn: async ({ signal }) =>
      statusDetails.parse((await apiClient.get<unknown>('/api/me/status', { signal })).data),
    refetchOnWindowFocus: true,
  })
}
