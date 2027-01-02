import type { UseFormSetError } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'

import { login } from '@/api/authSession'
import { ROUTES } from '@/constants/routes'
import {
  getRoleDestination,
  useLoginRedirectPath,
} from '@/features/auth/hooks/useLoginRedirectPath'
import type { LoginFormValues } from '@/features/auth/schemas/loginSchema'
import { getAuthError } from '@/lib/authError'

export function useLogin(setError: UseFormSetError<LoginFormValues>) {
  const navigate = useNavigate()
  const from = useLoginRedirectPath()
  return async function submit({ email, password }: LoginFormValues) {
    try {
      const { role, status } = await login({ email, password })
      await navigate(status === 'ACTIVE' ? getRoleDestination(role, from) : ROUTES.accountStatus, {
        replace: true,
      })
    } catch (error) {
      const failure = getAuthError(error, '로그인할 수 없습니다. 잠시 후 다시 시도해 주세요.')
      if (failure.system) return
      const generalReasons: string[] = []
      for (const { field, reason } of failure.errors) {
        if (field === 'email' || field === 'password') setError(field, { message: reason })
        else if (reason.trim()) generalReasons.push(reason)
      }
      setError('root.server', { message: [failure.message, ...generalReasons].join(' ') })
      if (failure.traceId) setError('root.traceId', { message: failure.traceId })
    }
  }
}
