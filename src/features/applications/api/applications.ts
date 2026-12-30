import { useQuery } from '@tanstack/react-query'

import { apiClient } from '@/api/client'
import type { PageResponse } from '@/types/api'

export const statusLabels = { PENDING: '심사 대기', APPROVED: '승인', REJECTED: '반려' } as const
export type Decision = Exclude<keyof typeof statusLabels, 'PENDING'>
export type Application = {
  applicationId: number
  name: string
  organization: string
  email: string
  appliedAt: string
  status: keyof typeof statusLabels
  rejectReason?: string | null
}
export const applicationKey = ['admin', 'applications'] as const
export function useApplications(status: keyof typeof statusLabels, page: number) {
  return useQuery({
    queryKey: [...applicationKey, status, page],
    queryFn: async ({ signal }) =>
      (
        await apiClient.get<PageResponse<Application>>('/api/admin/applications', {
          params: { status, page, size: 10 },
          signal,
        })
      ).data,
  })
}
export function useApplication(id: number) {
  return useQuery({
    queryKey: [...applicationKey, 'detail', id],
    queryFn: async ({ signal }) =>
      (await apiClient.get<Application>(`/api/admin/applications/${id}`, { signal })).data,
  })
}
export async function reviewApplication(id: number, decision: Decision, reason: string) {
  await apiClient.post(`/api/admin/applications/${id}/review`, {
    decision,
    ...(decision === 'REJECTED' ? { rejectReason: reason.trim() } : {}),
  })
}
