import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import type { z } from 'zod'

import { Form } from '@/components/form/Form'
import { FormInput } from '@/components/form/FormInput'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/constants/routes'
import { changePassword, useMyAccount } from '@/features/account/api/myAccount'
import { passwordSchema } from '@/features/account/schemas/passwordSchema'
import { getApiError } from '@/lib/apiError'
import { formatKoreanDateTime } from '@/lib/date'
import { useAuthStore } from '@/stores/authStore'

export function MyAccountPage() {
  const account = useMyAccount()
  const form = useForm<z.infer<typeof passwordSchema>>({ resolver: zodResolver(passwordSchema) })
  const cache = useQueryClient()
  const navigate = useNavigate()
  async function submit(values: z.infer<typeof passwordSchema>) {
    const version = useAuthStore.getState().sessionVersion
    try {
      await changePassword(values.currentPassword, values.newPassword)
      if (useAuthStore.getState().sessionVersion !== version) return
      form.reset()
      cache.clear()
      useAuthStore.getState().clearSession()
      toast.success('비밀번호가 변경되었습니다. 새 비밀번호로 다시 로그인해 주세요.')
      await navigate(ROUTES.login, { replace: true })
    } catch (e) {
      if (useAuthStore.getState().sessionVersion !== version) return
      const fields = getApiError(e)?.errors ?? []
      const passwordFields = fields.filter(
        (field) => field.field === 'currentPassword' || field.field === 'newPassword',
      )
      if (passwordFields.length) {
        for (const field of passwordFields)
          form.setError(field.field as 'currentPassword' | 'newPassword', { message: field.reason })
        return
      }
      form.setError('root', {
        message: [
          getApiError(e)?.message ??
            (e instanceof Error ? e.message : '비밀번호를 변경하지 못했습니다.'),
          getApiError(e)?.traceId ? `문의 번호 ${getApiError(e)?.traceId}` : '',
        ]
          .filter(Boolean)
          .join(' '),
      })
    }
  }
  return (
    <>
      <PageHeader title="내 계정" />
      <div className="grid max-w-[912px] items-start gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-7">
          <h2 className="mb-5 text-section font-semibold">소속 정보</h2>
          {account.isPending ? (
            <p role="status">정보를 불러오는 중입니다.</p>
          ) : account.data && !account.isError ? (
            <dl className="space-y-5 font-medium [&_dt]:text-ink-700 [&_dd]:text-ink-900">
              <div>
                <dt>이름</dt>
                <dd>{account.data.name}</dd>
              </div>
              <div>
                <dt>소속</dt>
                <dd>{account.data.organization || '—'}</dd>
              </div>
              <div>
                <dt>이메일</dt>
                <dd>{account.data.email}</dd>
              </div>
              <div>
                <dt>가입 승인일</dt>
                <dd>
                  {account.data.approvedAt
                    ? formatKoreanDateTime(account.data.approvedAt).split(' ')[0]
                    : '—'}
                </dd>
              </div>
            </dl>
          ) : (
            <p role="alert">
              {getApiError(account.error)?.message ?? '정보를 불러오지 못했습니다.'}{' '}
              {getApiError(account.error)?.traceId && (
                <small className="block">문의 번호 {getApiError(account.error)?.traceId}</small>
              )}
              <Button variant="secondary" onClick={() => void account.refetch()}>
                다시 시도
              </Button>
            </p>
          )}
        </section>
        <section className="rounded-2xl border border-line bg-surface p-7">
          <h2 className="mb-5 text-section font-semibold">비밀번호 변경</h2>
          <Form form={form} onSubmit={submit} className="space-y-4">
            <FormInput
              required
              className="h-[47px] rounded-[10px]"
              name="currentPassword"
              type="password"
              label="현재 비밀번호"
              placeholder="현재 비밀번호 입력"
              autoComplete="current-password"
            />
            <FormInput
              required
              className="h-[47px] rounded-[10px]"
              name="newPassword"
              type="password"
              label="새 비밀번호"
              placeholder="영문, 숫자, 특수문자 포함 10자 이상"
              autoComplete="new-password"
            />
            <FormInput
              required
              className="h-[47px] rounded-[10px]"
              name="confirm"
              type="password"
              label="새 비밀번호 확인"
              placeholder="한 번 더 입력"
              autoComplete="new-password"
            />
            {form.formState.errors.root && <p role="alert">{form.formState.errors.root.message}</p>}
            <Button
              className="h-[45px] w-full rounded-[10px] bg-brand font-semibold"
              type="submit"
              disabled={form.formState.isSubmitting}
            >
              비밀번호 변경
            </Button>
          </Form>
        </section>
      </div>
    </>
  )
}
