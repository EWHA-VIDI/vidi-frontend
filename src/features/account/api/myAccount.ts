import { useQuery } from '@tanstack/react-query'

import { apiClient } from '@/api/client'

type Account = {
  name: string
  email: string
  organization: string | null
  approvedAt: string | null
}
export function useMyAccount() {
  return useQuery({
    queryKey: ['me', 'account'],
    queryFn: async ({ signal }) => (await apiClient.get<Account>('/api/me', { signal })).data,
  })
}
export async function changeName(name: string) {
  await apiClient.patch('/api/me', { name })
}
export async function changePassword(currentPassword: string, newPassword: string) {
  await apiClient.patch('/api/me/password', { currentPassword, newPassword })
}
