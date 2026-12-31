import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'

import { login } from '@/api/authSession'
import { ROUTES } from '@/constants/routes'
import { getAuthError } from '@/features/auth/api/authError'
import {
  getRoleDestination,
  useLoginRedirectPath,
} from '@/features/auth/hooks/useLoginRedirectPath'
import { type LoginFormValues, loginSchema } from '@/features/auth/schemas/loginSchema'
import { useAuthStore } from '@/stores/authStore'

export function LoginPage() {
  const navigate = useNavigate()
  const from = useLoginRedirectPath()
  const ready = useAuthStore((s) => s.isInitialized)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  async function submit({ email, password }: LoginFormValues) {
    try {
      const { role, status } = await login({ email, password })
      await navigate(status === 'ACTIVE' ? getRoleDestination(role, from) : ROUTES.accountStatus, {
        replace: true,
      })
    } catch (error) {
      const failure = getAuthError(error, '로그인할 수 없습니다. 잠시 후 다시 시도해 주세요.')
      if (failure.system) return
      for (const { field, reason } of failure.errors) {
        if (field === 'email' || field === 'password') setError(field, { message: reason })
      }
      setError('root.server', { message: failure.message })
      if (failure.traceId) setError('root.traceId', { message: failure.traceId })
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-scaffold px-5 py-12">
      <section className="w-full max-w-md">
        <Link
          to={ROUTES.home}
          className="mb-8 block text-center font-serif text-4xl font-bold tracking-tight text-primary-700"
        >
          VIDI
        </Link>
        <form
          className="rounded-3xl border border-line bg-white p-7 shadow-xl shadow-primary-100/40 sm:p-10"
          onSubmit={handleSubmit(submit)}
          noValidate
        >
          <h1 className="text-3xl font-bold tracking-tight">로그인</h1>
          <p className="mt-2 mb-8 text-sm text-ink-500">VIDI 조사 시스템에 접속합니다.</p>
          {(['email', 'password'] as const).map((name) => (
            <div key={name} className="mb-5">
              <label htmlFor={name} className="text-sm font-semibold">
                {name === 'email' ? '이메일' : '비밀번호'}
              </label>
              <input
                required
                id={name}
                type={name === 'email' ? 'email' : 'password'}
                autoComplete={name === 'email' ? 'username' : 'current-password'}
                {...register(name)}
                aria-invalid={!!errors[name]}
                aria-describedby={errors[name] ? name + '-error' : undefined}
                className="mt-2 block w-full rounded-lg border border-line px-4 py-3 outline-primary-600"
              />
              {errors[name] && (
                <p id={name + '-error'} role="alert" className="mt-1 text-sm text-danger">
                  {errors[name].message}
                </p>
              )}
            </div>
          ))}
          {errors.root && (
            <p role="alert" className="mb-4 rounded-lg bg-danger-soft p-3 text-sm text-danger">
              {errors.root.server?.message}
              {errors.root.traceId?.message && (
                <small className="block">문의 번호 {errors.root.traceId?.message}</small>
              )}
            </p>
          )}
          <button
            type="submit"
            disabled={!ready || isSubmitting}
            className="mt-2 w-full rounded-lg bg-primary-600 py-3.5 font-semibold text-white hover:bg-primary-700 disabled:opacity-50"
          >
            {isSubmitting ? '로그인 중…' : '로그인'}
          </button>
          <div className="mt-6 text-center text-sm text-ink-500">
            계정이 없으신가요?{' '}
            <Link className="ml-2 font-semibold text-primary-700" to={ROUTES.signup}>
              회원가입
            </Link>
          </div>
        </form>
      </section>
    </main>
  )
}
