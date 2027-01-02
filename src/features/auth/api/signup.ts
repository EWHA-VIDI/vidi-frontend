import { z } from 'zod'

import { apiClient } from '@/api/client'

export async function requestEmailCode(email: string) {
  await apiClient.post('/api/auth/email-verifications', { email })
}
export async function verifyEmail(email: string, code: string) {
  const { data } = await apiClient.post<unknown>('/api/auth/email-verifications/verify', {
    email,
    code,
  })
  return z
    .object({ verificationToken: z.string().min(1), expiresAt: z.iso.datetime({ offset: true }) })
    .parse(data)
}
export async function sendApplication(input: FormData, reapply: boolean) {
  await apiClient.post(reapply ? '/api/me/applications' : '/api/auth/signup', input, {
    timeout: 120_000,
  })
}
