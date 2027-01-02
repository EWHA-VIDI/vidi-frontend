import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'

import { Form } from '@/components/form/Form'
import { FormInput } from '@/components/form/FormInput'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/constants/routes'
import { useLogin } from '@/features/auth/hooks/useLogin'
import { type LoginFormValues, loginSchema } from '@/features/auth/schemas/loginSchema'
import { useAuthStore } from '@/stores/authStore'

export function LoginPage() {
  const ready = useAuthStore((s) => s.isInitialized)
  const form = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })
  const submit = useLogin(form.setError)
  const { errors, isSubmitting } = form.formState
  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-5 py-12">
      <section className="w-full max-w-md">
        <Link
          to={ROUTES.home}
          className="mb-8 block text-center font-serif text-heading font-bold tracking-tight text-brand"
        >
          VIDI
        </Link>
        <Form
          form={form}
          onSubmit={submit}
          className="space-y-5 rounded-3xl border border-line bg-surface p-7 shadow-xl shadow-primary-100/40 sm:p-10"
        >
          <h1 className="text-title font-bold tracking-tight">로그인</h1>
          <p className="text-caption text-ink-500">VIDI 조사 시스템에 접속합니다.</p>
          <FormInput<LoginFormValues>
            name="email"
            label="이메일"
            type="email"
            autoComplete="username"
            required
          />
          <FormInput<LoginFormValues>
            name="password"
            label="비밀번호"
            type="password"
            autoComplete="current-password"
            required
          />
          {errors.root && (
            <p role="alert" className="rounded-lg bg-danger-soft p-3 text-caption text-danger">
              {errors.root.server?.message}
              {errors.root.traceId?.message && (
                <small className="block">문의 번호 {errors.root.traceId.message}</small>
              )}
            </p>
          )}
          <Button type="submit" disabled={!ready || isSubmitting} className="w-full">
            {isSubmitting ? '로그인 중…' : '로그인'}
          </Button>
          <div className="text-center text-caption text-ink-500">
            계정이 없으신가요?{' '}
            <Link className="ml-2 font-semibold text-brand" to={ROUTES.signup}>
              회원가입
            </Link>
          </div>
        </Form>
      </section>
    </main>
  )
}
