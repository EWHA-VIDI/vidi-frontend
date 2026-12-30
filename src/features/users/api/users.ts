import { useQuery } from '@tanstack/react-query'

import { apiClient } from '@/api/client'
import type { PageResponse } from '@/types/api'

export type UserStatus = 'ACTIVE' | 'SUSPENDED'
export type Role = 'ADMIN' | 'INVESTIGATOR'
export type ManagedUser = {
  memberId: number
  name: string
  organization: string | null
  email: string
  role: Role
  status: UserStatus
  lastLoginAt: string | null
}
export const userListKey = ['admin', 'users'] as const
export function useUsers(role: Role | '', status: UserStatus | '', page: number) {
  return useQuery({
    queryKey: [...userListKey, role, status, page],
    queryFn: async ({ signal }) =>
      (
        await apiClient.get<PageResponse<ManagedUser>>('/api/admin/users', {
          signal,
          params: { role: role || undefined, status: status || undefined, page, size: 10 },
        })
      ).data,
  })
}
export async function changeStatus(user: ManagedUser) {
  const status: UserStatus = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'
  return (
    await apiClient.patch<ManagedUser>(`/api/admin/users/${user.memberId}/status`, { status })
  ).data
}
