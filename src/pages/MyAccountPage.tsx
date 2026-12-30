import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import type { z } from 'zod'

import { Form } from '@/components/form/Form'
import { FormInput } from '@/components/form/FormInput'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ROUTES } from '@/constants/routes'
import { changeName, changePassword, useMyAccount } from '@/features/account/api/myAccount'
import { passwordSchema } from '@/features/account/schemas/passwordSchema'
import { formatKoreanDateTime } from '@/lib/date'
import { useAuthStore } from '@/stores/authStore'

export function MyAccountPage() {
  const account = useMyAccount()
  const form = useForm<z.infer<typeof passwordSchema>>({ resolver: zodResolver(passwordSchema) })
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [name, setName] = useState('')
  const [notice, setNotice] = useState('')
  const [changed, setChanged] = useState(false)
  const cache = useQueryClient()
  const navigate = useNavigate()
  async function saveName() {
    setSaving(true)
    try {
      await changeName(name.trim())
      await account.refetch()
      setEditing(false)
      setNotice('이름을 변경했습니다.')
    } catch {
      setNotice('이름을 변경하지 못했습니다. 다시 시도해 주세요.')
    } finally {
      setSaving(false)
    }
  }
  async function submit(values: z.infer<typeof passwordSchema>) {
    try {
      await changePassword(values.currentPassword, values.newPassword)
      form.reset()
      setChanged(true)
    } catch (e) {
      form.setError('root', {
        message: e instanceof Error ? e.message : '비밀번호를 변경하지 못했습니다.',
      })
    }
  }
  return (
    <>
      <PageHeader title="내 계정" />
      {changed ? (
        <section role="status">
          <h2>비밀번호가 변경되었습니다</h2>
          <p>새 비밀번호로 다시 로그인해 주세요.</p>
          <Button
            onClick={() => {
              useAuthStore.getState().clearSession()
              cache.clear()
              void navigate(ROUTES.login, { replace: true })
            }}
          >
            다시 로그인
          </Button>
        </section>
      ) : (
        <div className="grid max-w-[912px] items-start gap-8 lg:grid-cols-2">
          <section className="rounded-lg border border-line bg-white p-7">
            <h2 className="mb-5 text-xl font-semibold">소속 정보</h2>
            {account.isPending ? (
              <p role="status">정보를 불러오는 중입니다.</p>
            ) : account.data ? (
              <dl className="space-y-5">
                <div>
                  <dt>이름</dt>
                  <dd>
                    {editing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault()
                          void saveName()
                        }}
                      >
                        <Input
                          aria-label="이름"
                          required
                          maxLength={20}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                        />
                        <Button type="submit" disabled={saving || !name.trim()}>
                          저장
                        </Button>
                        <Button
                          disabled={saving}
                          variant="secondary"
                          onClick={() => setEditing(false)}
                        >
                          취소
                        </Button>
                      </form>
                    ) : (
                      <>
                        {account.data.name}{' '}
                        <button
                          onClick={() => {
                            setName(account.data.name)
                            setEditing(true)
                          }}
                          className="text-caption text-brand"
                        >
                          수정
                        </button>
                      </>
                    )}
                  </dd>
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
                정보를 불러오지 못했습니다.{' '}
                <button onClick={() => void account.refetch()}>다시 시도</button>
              </p>
            )}
            {notice && <p role="status">{notice}</p>}
          </section>
          <section className="rounded-lg border border-line bg-white p-7">
            <h2 className="mb-5 text-xl font-semibold">비밀번호 변경</h2>
            <Form form={form} onSubmit={submit} className="space-y-4">
              <FormInput
                name="currentPassword"
                type="password"
                label="현재 비밀번호"
                placeholder="현재 비밀번호 입력"
                autoComplete="current-password"
              />
              <FormInput
                name="newPassword"
                type="password"
                label="새 비밀번호"
                placeholder="영문, 숫자, 특수문자 포함 10자 이상"
                autoComplete="new-password"
              />
              <FormInput
                name="confirm"
                type="password"
                label="새 비밀번호 확인"
                placeholder="한 번 더 입력"
                autoComplete="new-password"
              />
              {form.formState.errors.root && (
                <p role="alert">{form.formState.errors.root.message}</p>
              )}
              <Button className="w-full" type="submit" disabled={form.formState.isSubmitting}>
                비밀번호 변경
              </Button>
            </Form>
          </section>
        </div>
      )}
    </>
  )
}
